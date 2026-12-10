import "server-only";

import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";
import type { activityTypes } from "../types/activities";
import { revalidateTag } from "next/cache";

export async function SetStatusInProfileMovie({
    userId,
    movieTMDBId,
    movieTitle,
    movieURL,
    updateType,
    rating
}: {
    userId: string;
    movieTMDBId: number;
    movieTitle: string;
    movieURL: string | null;
    updateType: activityTypes;
    rating?: number;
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

        const now = new Date(Date.now());
        
        // maybe the profile doesnt have to be fetched and the favorite insert can be one call? or one only one userprofile update call?
        const profile = await db.orm.public.UserProfile
            .where({ userId })
            .select("id", "username")
            .first();

        if(!profile?.username){
            throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        }

        revalidateTag(`profile-${profile.username}`, "max");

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

                case "seen": 
                    // rewatch count from number of activities
                    const { total } = await tx.orm.public.Activity
                        .where({ userProfileId: profile.id, movieId: movie.id })
                        .where((a) => a.type.in(["seen", "rewatched"]))
                        .aggregate((a) => ({ total: a.count() }));
                        
                    await tx.orm.public.ProfileMovie
                        .upsert({
                            conflictOn: { userProfileId: profile.id, movieId: movie.id },
                            create: {
                                userProfileId: profile.id, 
                                movieId: movie.id,
                                seenAt: now,
                                seenCount: total + 1
                            },
                            update: {
                                seenAt: now,
                                seenCount: total + 1
                            }
                        })
                    
                    await tx.orm.public.Activity
                        .create({
                            movieId: movie.id,
                            userProfileId: profile.id,
                            type: total === 0 ? "seen" : "rewatched",
                        });
                    
                    return;

                case "rating":
                    await tx.orm.public.ProfileMovie
                        .upsert({
                            conflictOn: { userProfileId: profile.id, movieId: movie.id },
                            create: {
                                userProfileId: profile.id, 
                                movieId: movie.id,
                                rating: rating!
                            },
                            update: {
                                rating: rating!
                            }
                        })

                    await tx.orm.public.Activity
                        .where({ userProfileId: profile.id, movieId: movie.id, type: "rating" })
                        .deleteAll();
                    
                    await tx.orm.public.Activity
                        .create({
                            movieId: movie.id,
                            userProfileId: profile.id,
                            type: updateType,
                            rating: rating!
                        });
                    
                    return;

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
        const profileMovie = await db.orm.public.ProfileMovie
            .where((pm) => pm.userProfile.some((u) => u.userId.eq(userId)))
            .where((pm) => pm.movie.some((m) => m.tmdbId.eq(movieTMDBId)))
            .select("favoritedAt", "watchlistedAt", "seenAt", "seenCount", "rating")
            .first();

        return {
            isFavorited: !!profileMovie?.favoritedAt,
            isWatchlisted: !!profileMovie?.watchlistedAt,
            isSeen: !!profileMovie?.seenAt,
            seenCount: profileMovie?.seenCount,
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
            db.orm.public.UserProfile.where({ userId }).select("id", "username").first(),
            db.orm.public.Movie.where({ tmdbId: movieTMDBId }).select("id").first(),
        ]);

        if (!profile?.username) {
            throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        }

        if (!movie) {
            throw new TRPCError({ code: "NOT_FOUND", message: "Movie not found" });
        }

        revalidateTag(`profile-${profile.username}`, "max");

        return await db.transaction(async (tx) => {

            if (updateType === "seen") {
                const deleteRewatch = await tx.orm.public.Activity
                    .where({ userProfileId: profile.id, movieId: movie.id, type: "rewatched" })
                    .orderBy((a) => a.createdAt.desc())
                    .delete();
                
                if(deleteRewatch){
                    await tx.orm.public.ProfileMovie
                        .where({ userProfileId: profile.id, movieId: movie.id })
                        .updateAll((p, { fns }) => ({
                            seenCount: fns.raw`${p.seenCount} - 1`.returns('pg/int4@1'),
                        }));
                    return;
                }
            }

            const clearField = {
                favorited: { favoritedAt: null },
                watchlisted: { watchlistedAt: null },
                rating: { rating: null },

            } as const;

            if(updateType === "seen"){
                await tx.orm.public.ProfileMovie
                    .where({ userProfileId: profile.id, movieId: movie.id })
                    .updateAll((p, { fns }) => ({
                        seenCount: fns.raw`${p.seenCount} - 1`.returns('pg/int4@1'),
                        seenAt: null,
                    }));
            }else{
                await tx.orm.public.ProfileMovie
                    .where({ userProfileId: profile.id, movieId: movie.id })
                    .updateAll(clearField[updateType]);
            }

            // delete entry if cleared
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