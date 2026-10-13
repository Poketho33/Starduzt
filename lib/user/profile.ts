import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";

import type { activityTypes } from "../types/activities";
type WithTypes<T> = T & { types: activityTypes[] };
function mergeRecentActivity<T extends { movieId: string | number; type: activityTypes }>( activities: T[], max: number ): WithTypes<T>[] {
    const runs: WithTypes<T>[] = [];

    for (const activity of activities) {
        const last = runs[runs.length - 1];

        if ( last && last.movieId === activity.movieId && last.type !== "rewatched" && activity.type !== "rewatched") {
            last.types.unshift(activity.type);
        } else {
            if (runs.length === max) break;

            // add activity to types array  
            runs.push({ ...activity, types: [activity.type] });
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

export async function GetUserProfile({
    username,
}: {
    username: string;
}) {
    try {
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
                        .select("id")
                        .include("movie", (m) => m.select("tmdbId", "title", "imgURL"))
                        .limit(10),

                    watchlist: pm
                        .where((p) => p.watchlistedAt.isNotNull())
                        .orderBy((p) => p.watchlistedAt.desc())
                        .select("id")
                        .include("movie", (m) => m.select("tmdbId", "title", "imgURL"))
                        .limit(5),

                    seen: pm
                        .where((p) => p.seenAt.isNotNull())
                        .orderBy((p) => p.seenAt.desc())
                        .select("id", "favoritedAt", "rating")
                        .include("movie", (m) => m.select("tmdbId", "title", "imgURL"))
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
            .include("activities", (al) => 
                al
                .orderBy((a) => a.createdAt.desc())
                .select("id", "type", "movieId")
                .include("movie", (m) => 
                    m.select("tmdbId", "title", "imgURL")
                )
                .limit(40)
            )
            .first();

        if (!profile) {
            throw new TRPCError({
                code: "NOT_FOUND",
                message: "User not found",
            });
        }

        const mergedActivities = mergeRecentActivity(profile.activities, 6);

        const rewatchedMovieIds = [
            ...new Set(mergedActivities.filter((a) => a.type === "rewatched").map((a) => a.movieId)),
        ];

        const rewatches = rewatchedMovieIds.length
            ? await db.orm.public.Activity
                .where({ userProfileId: profile.id, type: "rewatched" })
                .where((a) => a.movieId.in(rewatchedMovieIds))
                .select("id", "movieId")
                .all()
            : [];

        const activities = mergedActivities.map((a) => {
            if (a.type !== "rewatched") return { ...a, rewatchNumber: null };

            const forMovie = rewatches.filter((r) => r.movieId === a.movieId);
            return {
                ...a,
                rewatchNumber: forMovie.filter((r) => r.id <= a.id).length,
            };
        });

        return { 
            success: true,
            userProfile: {
                ...profile,
                personalSelection: profile.personalSelection.filter(hasMovie),
                profileMovies: {
                    ...profile.profileMovies,
                    favorites: profile.profileMovies.favorites.filter(hasMovie),
                    watchlist: profile.profileMovies.watchlist.filter(hasMovie),
                    seen: profile.profileMovies.seen.filter(hasMovie).map((s) => ({
                        ...s,
                        favoritedAt: !!s.favoritedAt,
                    }))
                },
            },
            activities: activities.filter(hasMovie), // filter is written here and not in the function as movies are non-nullable
        };
    } catch (error: unknown) {
        if (error instanceof TRPCError) {
            throw error;
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
                error instanceof Error
                    ? error.message
                    : "Unexpected server error",
        });
    }
}



export async function GetUserProfileMovies({
    username,
}: {
    username: string;
}) {
    try {
        const profile = await db.orm.public.UserProfile
            .where((p) => p.username.ilike(username))
            .select("id", "userId")
            .include("profileMovies", (pm) =>
                pm.combine({
                    favorites: pm
                        .where((p) => p.favoritedAt.isNotNull())
                        .orderBy((p) => p.favoritedAt.desc())
                        .select("id", "rating")
                        .include("movie", (m) => m.select("tmdbId", "title", "imgURL")),

                    seen: pm
                        .where((p) => p.seenAt.isNotNull())
                        .orderBy((p) => p.seenAt.desc())
                        .select("id", "favoritedAt", "rating")
                        .include("movie", (m) => m.select("tmdbId", "title", "imgURL")),
                })
            )
            .first();

        if (!profile) {
            throw new TRPCError({
                code: "NOT_FOUND",
                message: "User not found",
            });
        }

        return { 
            success: true,
            userProfileMovies: {
                ...profile,
                profileMovies: {
                    ...profile.profileMovies,
                    favorites: profile.profileMovies.favorites.filter(hasMovie),
                    seen: profile.profileMovies.seen.filter(hasMovie).map((s) => ({
                        ...s,
                        favoritedAt: !!s.favoritedAt,
                    }))
                },
            },
        };
    } catch (error: unknown) {
        if (error instanceof TRPCError) {
            throw error;
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
                error instanceof Error
                    ? error.message
                    : "Unexpected server error",
        });
    }
}


export async function GetUserProfileWatchlist({
    username,
}: {
    username: string;
}) {
    try {
        const profile = await db.orm.public.UserProfile
            .where((p) => p.username.ilike(username))
            .select("id", "userId")
            .include("profileMovies", (pm) =>
                pm.combine({
                    watchlist: pm
                        .where((p) => p.watchlistedAt.isNotNull())
                        .orderBy((p) => p.watchlistedAt.desc())
                        .select("id")
                        .include("movie", (m) => m.select("tmdbId", "title", "imgURL")),
                })
            )
            .first();

        if (!profile) {
            throw new TRPCError({
                code: "NOT_FOUND",
                message: "User not found",
            });
        }

        return { 
            success: true,
            userProfileMovies: {
                ...profile,
                profileMovies: {
                    ...profile.profileMovies,
                    watchlist: profile.profileMovies.watchlist.filter(hasMovie),
                },
            },
        };
    } catch (error: unknown) {
        if (error instanceof TRPCError) {
            throw error;
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
                error instanceof Error
                    ? error.message
                    : "Unexpected server error",
        });
    }
}