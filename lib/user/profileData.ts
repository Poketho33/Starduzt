import "server-only";

import { db } from "@/prisma";
import { revalidateTag } from "next/cache";
import { TRPCError } from "@trpc/server";
import type { MergedFilm } from "../types/data";
import { searchMovieByName } from "../tmdb/getMovie";
import { activityTypes } from "../types/activities";
// import { auth } from "../auth/server";
// import { del } from "@vercel/blob";

// export async function DeleteUser({ userId, } : { userId: string; }) {
//     const profile = await db.orm.public.UserProfile
//         .where({ userId })
//         .select("id", "username", "image")
//         .first();

//     await auth.deleteUser();
        
//     if (!profile?.username) {
//         throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
//     }


//     if (profile.image && profile.image.startsWith(`https://h2zleukcj3l5m2ju.public.blob.vercel-storage.com/avatars/${userId}`)) {
//         await del(profile.image).catch((e) => {
//             console.error({
//                 code: "INTERNAL_SERVER_ERROR",
//                 message: "Avatar cleanup failed",
//                 cause: e,
//             });
//         }); 
//     }

    
//     revalidateTag(`profile-${profile.username}`, { expire: 0 });
// }


type ImportProps = {
    userId: string;
    rows: MergedFilm[];
}

async function searchTmdbMovie({ title, year }: { title: string; year: string; }){
    const movies = await searchMovieByName({ title, year });

    if(!movies.results || movies.results.length === 0){
        return null;
    }

    const first = movies.results[0]!;
    return {
        tmdbId: first.id,
        title: first.title,
        imgURL: first.poster_path,
    };
}

export async function ImportData({ userId, rows } : ImportProps) {
    const profile = await db.orm.public.UserProfile
        .where({ userId })
        .select("id")
        .first();
        
    if (!profile?.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
    }

    if (rows.length === 0) return { imported: 0, errors: 0 };

    const lettIds = Array.from(
        new Set(rows.map((r) => r.lettId).filter((id): id is string => Boolean(id)))
    );

    // main issue with this is that we assume user dropped zip gives correct lettId for movie, 
    // might need to rethink logic, but letterboxd export doesnt give tmdbId or conversion
    const existingMovies = lettIds.length > 0
        ? await db.orm.public.Movie
            .select("tmdbId", "lettId")
            .where((m) => m.lettId.in(lettIds))
            .all()
        : [];

    const tmdbByLettId = new Map<string, number>();
    for (const movie of existingMovies) {
        if (movie.lettId) tmdbByLettId.set(movie.lettId, movie.tmdbId);
    }

    // get rest from tmdb search
    const misses = rows.filter((r) => !r.lettId || !tmdbByLettId.has(r.lettId));

    const concurrency = 6;
    const newlyFound: Array<{
        row: MergedFilm;
        tmdbId: number;
        title: string;
        imgURL: string | null;
    }> = [];
    let errors = 0;

    for (let i = 0; i < misses.length; i += concurrency) {
        const batch = misses.slice(i, i + concurrency);
        const settled = await Promise.all(
            batch.map(async (row) => {
                try {
                    const hit = await searchTmdbMovie({ title: row.name, year: row.year });
                    return { row, hit };
                } catch {
                    return { row, hit: null };
                }
            })
        );

        for (const { row, hit } of settled) {
            if (!hit) {
                errors++;
                continue;
            }
            newlyFound.push({
                row,
                tmdbId: hit.tmdbId,
                title: hit.title,
                imgURL: hit.imgURL,
            });
            if (row.lettId) tmdbByLettId.set(row.lettId, hit.tmdbId);
        }
    }

    // add lettId to rest of movies
    if (newlyFound.length > 0) {
        await Promise.all(
            newlyFound.map((m) =>
                db.orm.public.Movie.upsert({
                    conflictOn: ["tmdbId"],
                    create: {
                        tmdbId: m.tmdbId,
                        lettId: m.row.lettId ?? null,
                        title: m.title,
                        imgURL: m.imgURL,
                    },
                    update: {
                        // Attach lettId if the movie already existed from a normal TMDB search
                        ...(m.row.lettId ? { lettId: m.row.lettId } : {}),
                    },
                })
            )
        );
    }

    const resolvedTmdbIds = Array.from(
        new Set([
            ...existingMovies.map((m) => m.tmdbId),
            ...newlyFound.map((m) => m.tmdbId),
        ])
    );

    const movieRows =
        resolvedTmdbIds.length > 0
            ? await db.orm.public.Movie
                .select("id", "tmdbId")
                .where((m) => m.tmdbId.in(resolvedTmdbIds))
                .all()
            : [];

    const movieIdByTmdbId = new Map<number, string>(
        movieRows.map((m) => [m.tmdbId, m.id])
    );

    const profileUpserts: Array<{
        userProfileId: string;
        movieId: string;

        rating: number | null;
        seenAt: Date | null;
        watchlistedAt: Date | null;
        favoritedAt: Date | null;
        seenCount: number;
    }> = [];

    const activityUpserts: Array<{
        userProfileId: string;
        movieId: string;

        type: activityTypes;
        rating?: number | null;
        createdAt?: Date;
    }> = [];

    const toUtcDate = (value?: string | null): Date | null => {
        if (!value) return null;
        const d = new Date(`${value.trim()}T00:00:00.000Z`);
        return Number.isNaN(d.getTime()) ? null : d;
    };

    for (const row of rows) {
        const tmdbId = row.lettId ? tmdbByLettId.get(row.lettId) : undefined;
        if (!tmdbId) continue;

        const movieId = movieIdByTmdbId.get(tmdbId);
        if (!movieId) continue;

        const seenAt = toUtcDate(row.seenAt);
        const watchlistedAt = toUtcDate(row.watchlistedAt);
        const favoritedAt = toUtcDate(row.favoritedAt);
        const rating = row.rating ?? null;

        profileUpserts.push({
            userProfileId: profile.id,
            movieId,
            rating: rating,
            seenAt,
            watchlistedAt,
            favoritedAt,
            seenCount: seenAt !== null ? 1 : 0,
        });

        if(!!seenAt){
            activityUpserts.push({
                userProfileId: profile.id,
                movieId,
                type: "seen",
                createdAt: seenAt
            })
        }
        if(!!watchlistedAt){
            activityUpserts.push({
                userProfileId: profile.id,
                movieId,
                type: "watchlisted",
                createdAt: watchlistedAt
            })
        }
        if(!!favoritedAt){
            activityUpserts.push({
                userProfileId: profile.id,
                movieId,
                type: "favorited",
                createdAt: favoritedAt
            })
        }
        if(rating){
            const ratedAt = toUtcDate(row.ratedAt);
            if(ratedAt){
                activityUpserts.push({
                    userProfileId: profile.id,
                    movieId,
                    type: "rating",
                    rating: rating,
                    createdAt: ratedAt,
                });                
            }else{
                activityUpserts.push({
                    userProfileId: profile.id,
                    movieId,
                    type: "rating",
                    rating: rating
                });
            }
        }
    }

    const inserted = await db.orm.public.ProfileMovie.createAndCount(profileUpserts, {
        onConflict: "skip"
    });

    const insertedActivities = await db.orm.public.Activity.createAndCount(activityUpserts, {
        onConflict: "skip"
    });

    return {
        imported: inserted,
        errors,
    };

}