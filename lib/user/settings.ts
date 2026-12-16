import "server-only"

import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";
import { revalidateTag } from "next/cache";
import { Movie } from "../types/movie";
import { Series } from "../types/series";

export async function UpdateSettingsProfile({
    userId,
    username,
    bio,
    mood,
}: {
    userId: string;
    username: string;
    bio: string;
    mood: string;
}) {
    const old = await db.orm.public.UserProfile
        .where({ userId })
        .select("id", "username")
        .first();

    if (!old) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User profile not found" });
    }

    await db.orm.public.UserProfile
        .where({ userId })
        .update({
            username,
            bio,
            mood,
        })
        .catch((e: any) => {
            if (e?.code === "23505" || e?.cause?.code === "23505") {
                throw new TRPCError({ code: "CONFLICT", message: "Username is already taken" });
            }
            throw e;
        });

    revalidateTag(`profile-${username}`, { expire: 0 });
    revalidateTag(`profile-${old.username}`, { expire: 0 });
}

export async function UpdateSettingsMovies({
    userId,
    obsession,
    deleteSelection,
    personalSelection,
}: {
    userId: string;
    obsession: Movie | null;
    deleteSelection?: number[] | null;
    personalSelection?: {
        order: number;
        movie: Movie;
    }[] | null;
}) {
    
    return await db.transaction(async (tx) => {
        let obsessionMovie = null;
        if(obsession){
            obsessionMovie = await tx.orm.public.Movie.upsert({
                conflictOn: { tmdbId: obsession.tmdbId },
                update: { 
                    imgURL: obsession.imgURL,
                    title: obsession.title,
                },
                create: {
                    tmdbId: obsession.tmdbId,
                    title: obsession.title,
                    imgURL: obsession.imgURL
                }
            });
        }
    
        const profile = await tx.orm.public.UserProfile
            .where({ userId })
            .select("id", "username")
            .update({
                movieId: obsessionMovie ? obsessionMovie.id : null,
            })
    
        if(!profile?.username){
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "User profile not found",
            });
        }

        // remove voided movies from personal selection
        if (deleteSelection && deleteSelection.length > 0) {
            await tx.orm.public.UserMovieSelection
                .where({ userProfileId: profile.id })
                .where((s) => s.order.in(deleteSelection))
                .deleteAll();
        }

        if (!personalSelection || personalSelection.length === 0) {
            return;
        }

        // upsert movies, maybe instead of sequential find a different way?
        const movieMap = new Map<number, string>();
        for (const item of personalSelection) {
            const movie = await tx.orm.public.Movie.upsert({
                conflictOn: { tmdbId: item.movie.tmdbId },
                update: {
                    title: item.movie.title,
                    imgURL: item.movie.imgURL,
                },
                create: {
                    tmdbId: item.movie.tmdbId,
                    title: item.movie.title,
                    imgURL: item.movie.imgURL,
                },
            });
            movieMap.set(movie.tmdbId, movie.id);
        }

        // upsert user movie selections
        for (const item of personalSelection) {
            const movieId = movieMap.get(item.movie.tmdbId);
            if (!movieId) {
                throw new Error(
                    `Failed to resolve database ID for tmdbId: ${item.movie.tmdbId}`
                );
            }

            await tx.orm.public.UserMovieSelection.upsert({
                conflictOn: { userProfileId: profile.id, order: item.order },
                update: { movieId },
                create: {
                    userProfileId: profile.id,
                    order: item.order,
                    movieId,
                },
            });
        }

        revalidateTag(`profile-${profile.username}`, { expire: 0 });
    });

}


// prisma 8 makes includes nullable for some reason, this function should be removed when that is fixed
function hasMovie<T extends { movie: unknown }>(
  item: T
): item is T & { movie: NonNullable<T["movie"]> } {
  return item.movie != null;
}

export async function GetSettings({
    userId,
}: {
    userId: string;
}) {
    const profile = await db.orm.public.UserProfile
        .where((p) => p.userId.eq(userId))
        .select("id", "userId", "username", "image", "bio", "mood")
        .include("obsession", (o) =>
            o.select("tmdbId", "title", "imgURL")
        )
        .include("personalSelection", (ps) => 
            ps
            .orderBy((p) => p.order.asc())
            .select("order")
            .include("movie", (m) => 
                m.select("tmdbId", "title", "imgURL")
            )
            .limit(5)
        )
        .include("personalSelectionSeries", (ps) => 
            ps
            .orderBy((p) => p.order.asc())
            .select("order")
            .include("series", (m) => 
                m.select("tmdbId", "title", "imgURL")
            )
            .limit(5)
        )
        .first();

    if (!profile) {
        throw new TRPCError({
            code: "NOT_FOUND",
            message: "User not found",
        });
    }

    return { 
        userProfile: {
            ...profile,
            personalSelection: profile.personalSelection.filter(hasMovie),
        },
    };
}



///// Series /////

export async function UpdateSettingsSeries({
    userId,
    // obsession,
    deleteSelection,
    personalSelection,
}: {
    userId: string;
    // obsession: Movie | null;
    deleteSelection?: number[] | null;
    personalSelection?: {
        order: number;
        series: Series;
    }[] | null;
}) {
    
    return await db.transaction(async (tx) => {
        // let obsessionMovie = null;
        // if(obsession){
        //     obsessionMovie = await tx.orm.public.Movie.upsert({
        //         conflictOn: { tmdbId: obsession.tmdbId },
        //         update: { 
        //             imgURL: obsession.imgURL,
        //             title: obsession.title,
        //         },
        //         create: {
        //             tmdbId: obsession.tmdbId,
        //             title: obsession.title,
        //             imgURL: obsession.imgURL
        //         }
        //     });
        // }
    
        const profile = await tx.orm.public.UserProfile
            .where({ userId })
            .select("id", "username")
            // .update({
            //     movieId: obsessionMovie ? obsessionMovie.id : null,
            // })
            .first();
    
        if(!profile?.username){
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "User profile not found",
            });
        }

        // remove voided movies from personal selection
        if (deleteSelection && deleteSelection.length > 0) {
            await tx.orm.public.UserSeriesSelection
                .where({ userProfileId: profile.id })
                .where((s) => s.order.in(deleteSelection))
                .deleteAll();
        }

        if (!personalSelection || personalSelection.length === 0) {
            return;
        }

        // upsert movies, maybe instead of sequential find a different way?
        const seriesMap = new Map<number, string>();
        for (const item of personalSelection) {
            const movie = await tx.orm.public.Series.upsert({
                conflictOn: { tmdbId: item.series.tmdbId },
                update: {
                    title: item.series.title,
                    imgURL: item.series.imgURL,
                },
                create: {
                    tmdbId: item.series.tmdbId,
                    title: item.series.title,
                    imgURL: item.series.imgURL,
                },
            });
            seriesMap.set(movie.tmdbId, movie.id);
        }

        // upsert user movie selections
        for (const item of personalSelection) {
            const movieId = seriesMap.get(item.series.tmdbId);
            if (!movieId) {
                throw new Error(
                    `Failed to resolve database ID for tmdbId: ${item.series.tmdbId}`
                );
            }

            await tx.orm.public.UserSeriesSelection.upsert({
                conflictOn: { userProfileId: profile.id, order: item.order },
                update: { seriesId: movieId },
                create: {
                    userProfileId: profile.id,
                    order: item.order,
                    seriesId: movieId,
                },
            });
        }

        revalidateTag(`profile-${profile.username}`, { expire: 0 });
    });

}