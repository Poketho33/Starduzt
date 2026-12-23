import 'server-only'

import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";
import { cacheLife, cacheTag } from "next/cache";

import type { returnActivityTypes } from "../types/activities";
import { movieSortingOrderTypes, movieSortingSelectTypes } from "../types/movieSorting";

type WithTypes<T> = T & { types: returnActivityTypes[] };
function mergeRecentActivity<T extends { movieId: string | null; seriesId: string | null; type: returnActivityTypes }>( activities: T[], max: number ): WithTypes<T>[] {
    const runs: WithTypes<T>[] = [];

    for (const activity of activities) {
        const last = runs[runs.length - 1];
        
        if(activity.movieId){
            if ( last && last.movieId === activity.movieId &&
                last.type !== "rewatched" && activity.type !== "rewatched" &&
                last.type !== "rating" && activity.type !== "rating"
            ) {
                last.types.unshift(activity.type);
            } else {
                if (runs.length === max) break;
    
                // add activity to types array  
                runs.push({ ...activity, types: [activity.type] });
            }
        }else if(activity.seriesId){
            if ( last && last.seriesId === activity.seriesId &&
                last.type !== "rewatched" && activity.type !== "rewatched" &&
                last.type !== "rating" && activity.type !== "rating"
            ) {
                last.types.unshift(activity.type);
            } else {
                if (runs.length === max) break;
    
                // add activity to types array  
                runs.push({ ...activity, types: [activity.type] });
            }
        }else{
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "An activity does not have a movie nor a series",
            });
        }
    }
    return runs;
}

// prisma 8 makes includes nullable for some reason, this function should be removed when that is fixed
function hasMovie<T extends { movie: unknown }>(
  item: T
): item is T & { movie: NonNullable<T["movie"]> } {
  return item.movie != null;
}

function hasSeries<T extends { series: unknown }>(
  item: T
): item is T & { series: NonNullable<T["series"]> } {
  return item.series != null;
}

export async function GetUserProfile({ username, } : { username: string; }) {
    "use cache";
    cacheLife("minutes");
    cacheTag(`profile-${username}`);
    // console.log("CACHE MISS:", `profile-${username}`);

    const profile = await db.orm.public.UserProfile
        .where((p) => p.username.ilike(username))
        .select("id", "userId", "username", "image", "bio", "mood")
        .include("obsession", (o) =>
            o.select("tmdbId", "title", "imgURL")
        )
        .include("profileMovies", (pm) =>
            pm.combine({
                favorites: pm
                    .where((p) => p.favoritedAt.isNotNull())
                    .orderBy((p) => p.favoritedAt.desc())
                    .select("id", "rating", "seenCount")
                    .include("movie", (m) => m.select("tmdbId", "title", "imgURL"))
                    .limit(5),

                watchlist: pm
                    .where((p) => p.watchlistedAt.isNotNull())
                    .orderBy((p) => p.watchlistedAt.desc())
                    .select("id")
                    .include("movie", (m) => m.select("tmdbId", "title", "imgURL"))
                    .limit(5),

                seen: pm
                    .where((p) => p.seenAt.isNotNull())
                    .orderBy((p) => p.seenAt.desc())
                    .select("id", "favoritedAt", "rating", "seenCount")
                    .include("movie", (m) => m.select("tmdbId", "title", "imgURL", "id"))
                    .limit(5),

                favoriteCount: pm.where((p) => p.favoritedAt.isNotNull()).count(),
                watchlistCount: pm.where((p) => p.watchlistedAt.isNotNull()).count(),
                seenCount: pm.where((p) => p.seenAt.isNotNull()).count(),
                count: pm.count(),
            })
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
        .include("profileSeries", (pm) =>
            pm.combine({
                favorites: pm
                    .where((p) => p.favoritedAt.isNotNull())
                    .orderBy((p) => p.favoritedAt.desc())
                    .select("id", "rating", "seenCount")
                    .include("series", (m) => m.select("tmdbId", "title", "imgURL"))
                    .limit(5),

                watchlist: pm
                    .where((p) => p.watchlistedAt.isNotNull())
                    .orderBy((p) => p.watchlistedAt.desc())
                    .select("id")
                    .include("series", (m) => m.select("tmdbId", "title", "imgURL"))
                    .limit(5),

                seen: pm
                    .where((p) => p.seenAt.isNotNull())
                    .orderBy((p) => p.seenAt.desc())
                    .select("id", "favoritedAt", "rating", "seenCount")
                    .include("series", (m) => m.select("tmdbId", "title", "imgURL", "id"))
                    .limit(5),

                favoriteCount: pm.where((p) => p.favoritedAt.isNotNull()).count(),
                watchlistCount: pm.where((p) => p.watchlistedAt.isNotNull()).count(),
                seenCount: pm.where((p) => p.seenAt.isNotNull()).count(),
                count: pm.count(),
            })
        )
        .include("personalSelectionSeries", (pss) =>
            pss
            .orderBy((p) => p.order.asc())
            .select("order")
            .include("series", (s) =>
                s.select("tmdbId", "title", "imgURL")
            )
        )
        .include("activities", (al) => 
            al
            .orderBy((a) => a.createdAt.desc())
            .select("id", "type", "movieId", "seriesId", "rating")
            .include("movie", (m) => 
                m.select("tmdbId", "title", "imgURL")
            )
            .include("series", (s) => 
                s.select("tmdbId", "title", "imgURL")
            )
            .limit(40) // merge activities, so need more
        )
        .include("followers", (fs) => 
            fs.count()
        )
        .include("following", (fi) => 
            fi.count()
        )
        .first();

    if (!profile) {
        throw new TRPCError({
            code: "NOT_FOUND",
            message: "User not found",
        });
    }

    const mergedActivities = mergeRecentActivity(profile.activities, 6);


    const rewatchesPassed = new Map<{ movieId: string | null, seriesId: string | null }, number>();

    const activities = mergedActivities.map((a) => {
        if (a.type !== "rewatched") return { ...a, rewatchNumber: null };

        const newer = rewatchesPassed.get({ movieId: a.movieId, seriesId: a.seriesId }) ?? 0;
        rewatchesPassed.set({ movieId: a.movieId, seriesId: a.seriesId }, newer + 1);

        if(a.movieId){
            const forMovie = profile.profileMovies.seen.find((m) => m.movie?.id === a.movieId);
            if (!forMovie) return { ...a, rewatchNumber: null };
            return { ...a, rewatchNumber: forMovie.seenCount - newer - 1 };
        }else if(a.seriesId){
            const forSeries = profile.profileSeries.seen.find((m) => m.series?.id === a.seriesId);
            if (!forSeries) return { ...a, rewatchNumber: null };
            return { ...a, rewatchNumber: forSeries.seenCount - newer - 1 };
        }else{
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "An activity does not have a movie nor a series",
            });
        }
        
    });

    return { 
        success: true,
        userProfile: {
            ...profile,
            personalSelection: profile.personalSelection.filter(hasMovie),
            personalSelectionSeries: profile.personalSelectionSeries.filter(hasSeries),
            profileMovies: {
                ...profile.profileMovies,
                favorites: profile.profileMovies.favorites.filter(hasMovie),
                watchlist: profile.profileMovies.watchlist.filter(hasMovie),
                seen: profile.profileMovies.seen.filter(hasMovie).map((s) => ({
                    ...s,
                    favoritedAt: !!s.favoritedAt,
                }))
            },
            profileSeries: {
                ...profile.profileSeries,
                favorites: profile.profileSeries.favorites.filter(hasSeries),
                watchlist: profile.profileSeries.watchlist.filter(hasSeries),
                seen: profile.profileSeries.seen.filter(hasSeries).map((s) => ({
                    ...s,
                    favoritedAt: !!s.favoritedAt,
                }))
            }
        },
        activities: activities,
    };
}



type GetUserProfileMoviesProps = {
    username: string; 
    page: number; 
    select: movieSortingSelectTypes[];
    order: movieSortingOrderTypes;
}


const PAGE_SIZE = 36;

export async function GetUserProfileMovies({ username, page, select, order }: GetUserProfileMoviesProps) {

    // no check for profile existing, it should be impossible to not have a profile and have a session, but maybe re-add later

    let query = db.orm.public.ProfileMovie
        .where((pm) => pm.userProfile.some((p) => p.username.ilike(username)))

    select.map((s) => {
        switch(s){
            case "seen":
                query = query.where((pm) =>  pm.seenAt.isNotNull());
                break;
            case "favorited":
                query = query.where((pm) =>  pm.favoritedAt.isNotNull());
                break;
            case "watchlisted":
                query = query.where((pm) =>  pm.watchlistedAt.isNotNull());
                break;
            
            // fix case
            case "rating":
                query = query.where((pm) =>  pm.seenAt.isNotNull());
                break;
        }
    });

    switch(order){
        case "favoritedAt_desc":
            query = query.orderBy((pm) => pm.favoritedAt.desc({ nulls: "last" }))
            break;
        case "favoritedAt_asc":
            query = query.orderBy((pm) => pm.favoritedAt.asc({ nulls: "last" }))
            break;
        case "seenAt_desc":
            query = query.orderBy((pm) => pm.seenAt.desc({ nulls: "last" }))
            break;
        case "seenAt_asc":
            query = query.orderBy((pm) => pm.seenAt.asc({ nulls: "last" }))
            break;
        case "watchlistedAt_desc":
            query = query.orderBy((pm) => pm.watchlistedAt.desc({ nulls: "last" }))
            break;
        case "watchlistedAt_asc":
            query = query.orderBy((pm) => pm.watchlistedAt.asc({ nulls: "last" }))
            break;

        case "title_desc":
            query = query.orderBy((pm) => pm.movie.title.desc({ nulls: "last" }))
            break;
        case "title_asc":
            query = query.orderBy((pm) => pm.movie.title.asc({ nulls: "last" }))
            break;
    }

    const [total, movies] = await Promise.all([
        query.aggregate((a) => ({ total: a.count() })),
        query
            .select("favoritedAt", "seenAt", "rating", "seenCount")
            .include("movie", (m) => 
                m.select("tmdbId", "title", "imgURL")
            )
            .limit(PAGE_SIZE)
            .offset((page - 1) * PAGE_SIZE)
            .all()
    ]); 

    return { 
        pageCount: Math.max(1, Math.ceil(total.total / PAGE_SIZE)),
        movies: movies.filter(hasMovie).map(({ seenAt, favoritedAt, ...m }) => ({
            ...m,
            seen: !!seenAt,
            favorite: !!favoritedAt
        }))
    };
}


export async function GetUserProfileSeries({ username, page, select, order }: GetUserProfileMoviesProps) {

    // no check for profile existing, it should be impossible to not have a profile and have a session, but maybe re-add later

    let query = db.orm.public.ProfileSeries
        .where((pm) => pm.userProfile.some((p) => p.username.ilike(username)))

    select.map((s) => {
        switch(s){
            case "seen":
                query = query.where((pm) =>  pm.seenAt.isNotNull());
                break;
            case "favorited":
                query = query.where((pm) =>  pm.favoritedAt.isNotNull());
                break;
            case "watchlisted":
                query = query.where((pm) =>  pm.watchlistedAt.isNotNull());
                break;
            
            // fix case
            case "rating":
                query = query.where((pm) =>  pm.seenAt.isNotNull());
                break;
        }
    });

    switch(order){
        case "favoritedAt_desc":
            query = query.orderBy((pm) => pm.favoritedAt.desc({ nulls: "last" }))
            break;
        case "favoritedAt_asc":
            query = query.orderBy((pm) => pm.favoritedAt.asc({ nulls: "last" }))
            break;
        case "seenAt_desc":
            query = query.orderBy((pm) => pm.seenAt.desc({ nulls: "last" }))
            break;
        case "seenAt_asc":
            query = query.orderBy((pm) => pm.seenAt.asc({ nulls: "last" }))
            break;
        case "watchlistedAt_desc":
            query = query.orderBy((pm) => pm.watchlistedAt.desc({ nulls: "last" }))
            break;
        case "watchlistedAt_asc":
            query = query.orderBy((pm) => pm.watchlistedAt.asc({ nulls: "last" }))
            break;

        case "title_desc":
            query = query.orderBy((pm) => pm.series.title.desc({ nulls: "last" }))
            break;
        case "title_asc":
            query = query.orderBy((pm) => pm.series.title.asc({ nulls: "last" }))
            break;
    }

    const [total, series] = await Promise.all([
        query.aggregate((a) => ({ total: a.count() })),
        query
            .select("favoritedAt", "seenAt", "rating", "seenCount")
            .include("series", (m) => 
                m.select("tmdbId", "title", "imgURL")
            )
            .limit(PAGE_SIZE)
            .offset((page - 1) * PAGE_SIZE)
            .all()
    ]); 

    return { 
        pageCount: Math.max(1, Math.ceil(total.total / PAGE_SIZE)),
        series: series.filter(hasSeries).map(({ seenAt, favoritedAt, ...m }) => ({
            ...m,
            seen: !!seenAt,
            favorite: !!favoritedAt
        }))
    };
}