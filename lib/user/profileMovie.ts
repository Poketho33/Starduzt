import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";
import type { activityTypes } from "../types/activities";

export async function SetStatusInProfileMovie({
    userId,
    movieTMDBId,
    movieTitle,
    movieURL,
    updateType
}: {
    userId: string;
    movieTMDBId: number;
    movieTitle: string;
    movieURL: string | null;
    updateType: activityTypes;
}) {
    try {
        const movie = await db.orm.public.Movie.upsert({
            conflictOn: { tmdbId: movieTMDBId },
            update: { 
                imgURL: movieURL,
                title: movieTitle,
            },
            create: {
                tmdbId: movieTMDBId,
                title: movieTitle,
                imgURL: movieURL
            }
        });

        const now = Temporal.Now.instant();
        
        // maybe the profile doesnt have to be fetched and the favorite insert can be one call? or one only one userprofile update call?
        const profile = await db.orm.public.UserProfile
            .where({ userId })
            .select("id")
            .first();

        if(!profile){
            throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        }

        return await db.transaction(async (tx) => {

            switch(updateType){
                case "favorited": 
                    await tx.orm.public.ProfileMovie
                        .upsert({
                            conflictOn: { userProfileId: profile.id, movieId: movie.id },
                            create: {
                                userProfileId: profile.id, 
                                movieId: movie.id,
                                favoritedAt: now
                            },
                            update: {
                                favoritedAt: now
                            }
                        })
                    break;

                case "watchlisted": 
                    await tx.orm.public.ProfileMovie
                        .upsert({
                            conflictOn: { userProfileId: profile.id, movieId: movie.id },
                            create: {
                                userProfileId: profile.id, 
                                movieId: movie.id,
                                watchlistedAt: now
                            },
                            update: {
                                watchlistedAt: now
                            }
                        })
                    break;

                case "rewatched": 
                // do nothing, since rewatchCounter is derived from activities
                // includes seen to upsert the movie as seen if not yet done
                case "seen": 
                    await tx.orm.public.ProfileMovie
                        .upsert({
                            conflictOn: { userProfileId: profile.id, movieId: movie.id },
                            create: {
                                userProfileId: profile.id, 
                                movieId: movie.id,
                                seenAt: now
                            },
                            update: {
                                seenAt: now
                            }
                        })
                    break;

                case "disliked":
                case "liked": 
                    await tx.orm.public.ProfileMovie
                        .upsert({
                            conflictOn: { userProfileId: profile.id, movieId: movie.id },
                            create: {
                                userProfileId: profile.id, 
                                movieId: movie.id,
                                rating: updateType
                            },
                            update: {
                                rating: updateType
                            }
                        })

                    await tx.orm.public.Activity
                        .where({ userProfileId: profile.id, movieId: movie.id, })
                        .where((a) => a.type.in(["liked", "disliked"]))
                        .deleteAll();
                    break;

                default:
                    throw new TRPCError({
                        code: "INTERNAL_SERVER_ERROR",
                        message: "Could not determine activity to set",
                    });
            }
    

            await tx.orm.public.Activity
                .create({
                    movieId: movie.id,
                    userProfileId: profile.id,
                    type: updateType,
                    createdAt: now,
                });
        });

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


export async function GetProfileMovie({
  userId,
  movieTMDBId,
}: {
  userId: string;
  movieTMDBId: number;
}) {
    try {
        const [profile, movie] = await Promise.all([
            db.orm.public.UserProfile.where({ userId }).select("id").first(),
            db.orm.public.Movie.where({ tmdbId: movieTMDBId }).select("id").first(),
        ]);

        if (!profile) {
            throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        }

        if (!movie) {
            return {
                isFavorited: false,
                isWatchlisted: false,
                isSeen: false,
                rewatchCount: 0,
                rating: null,
            };
        }

        const [profileMovie, rewatches] = await Promise.all([
            db.orm.public.ProfileMovie
                .where({ userProfileId: profile.id, movieId: movie.id })
                .select("favoritedAt", "watchlistedAt", "seenAt", "rating")
                .first(),
            db.orm.public.Activity
                .where({
                    userProfileId: profile.id,
                    movieId: movie.id,
                    type: "rewatched",
                })
                .select("id")
                .all(),
        ]);

        return {
            isFavorited: !!profileMovie?.favoritedAt,
            isWatchlisted: !!profileMovie?.watchlistedAt,
            isSeen: !!profileMovie?.seenAt,
            rewatchCount: rewatches.length,
            rating: profileMovie?.rating,
        };
    } catch (error: unknown) {
        if (error instanceof TRPCError) throw error;

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error instanceof Error ? error.message : "Unexpected server error",
        });
    }
}


export async function RemoveStatusFromProfileMovie({
    userId,
    movieTMDBId,
    updateType
}: {
    userId: string;
    movieTMDBId: number;
    updateType: activityTypes;
}) {
    try {
        const [profile, movie] = await Promise.all([
            db.orm.public.UserProfile.where({ userId }).select("id").first(),
            db.orm.public.Movie.where({ tmdbId: movieTMDBId }).select("id").first(),
        ]);

        if (!profile) {
            throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        }

        if (!movie) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Movie not found" });
        }

        return await db.transaction(async (tx) => {

            if (updateType === "rewatched") {
                await tx.orm.public.Activity
                .where({ userProfileId: profile.id, movieId: movie.id, type: "rewatched" })
                .orderBy((a) => a.createdAt.desc())
                .delete();
                return;
            }

            const clearField = {
                favorited: { favoritedAt: null },
                watchlisted: { watchlistedAt: null },
                seen: { seenAt: null },
                liked: { rating: null },
                disliked: { rating: null },
            } as const;

            await tx.orm.public.ProfileMovie
                .where({ userProfileId: profile.id, movieId: movie.id })
                .updateAll(clearField[updateType]);


            await tx.orm.public.ProfileMovie
                .where({ userProfileId: profile.id, movieId: movie.id })
                .where((pm) => pm.favoritedAt.isNull())
                .where((pm) => pm.watchlistedAt.isNull())
                .where((pm) => pm.seenAt.isNull())
                .where((pm) => pm.rating.isNull())
                .deleteAll();
    
            await tx.orm.public.Activity
                .where({ userProfileId: profile.id, movieId: movie.id, type: updateType })
                .deleteAll();

            // remove rewatch history if seen tag is removed
            if (updateType === "seen") {
                await tx.orm.public.Activity
                    .where({ userProfileId: profile.id, movieId: movie.id, type: "rewatched" })
                    .deleteAll();
            }
        });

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