import "server-only";

import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";
import type { activityTypes } from "../types/activities";
import { revalidateTag } from "next/cache";

export async function SetStatusInProfileSeries({
    userId,
    tmdbId,
    title,
    posterPath,
    updateType,
    rating
}: {
    userId: string;
    tmdbId: number;
    title: string;
    posterPath: string | null;
    updateType: activityTypes;
    rating?: number;
}) {
    const series = await db.orm.public.Series.upsert({
        conflictOn: { tmdbId: tmdbId },
        update: { 
            imgURL: posterPath,
            title: title,
        },
        create: {
            tmdbId: tmdbId,
            title: title,
            imgURL: posterPath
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

    await db.transaction(async (tx) => {    
        switch(updateType){
            case "favorited": 
                await tx.orm.public.ProfileSeries
                    .upsert({
                        conflictOn: { userProfileId: profile.id, seriesId: series.id },
                        create: {
                            userProfileId: profile.id, 
                            seriesId: series.id,
                            favoritedAt: now
                        },
                        update: {
                            favoritedAt: now
                        }
                    })
                break;

            case "watchlisted": 
                await tx.orm.public.ProfileSeries
                    .upsert({
                        conflictOn: { userProfileId: profile.id, seriesId: series.id },
                        create: {
                            userProfileId: profile.id, 
                            seriesId: series.id,
                            watchlistedAt: now
                        },
                        update: {
                            watchlistedAt: now
                        }
                    })
                break;

            case "seen": 
                // rewatch count from number of activities
                // const { total } = await tx.orm.public.Activity
                //     .where({ userProfileId: profile.id, movieId: series.id })
                //     .where((a) => a.type.in(["seen", "rewatched"]))
                //     .aggregate((a) => ({ total: a.count() }));
                    
                // await tx.orm.public.ProfileMovie
                //     .upsert({
                //         conflictOn: { userProfileId: profile.id, movieId: series.id },
                //         create: {
                //             userProfileId: profile.id, 
                //             movieId: series.id,
                //             seenAt: now,
                //             seenCount: total + 1
                //         },
                //         update: {
                //             seenAt: now,
                //             seenCount: total + 1
                //         }
                //     })
                
                // await tx.orm.public.Activity
                //     .create({
                //         movieId: series.id,
                //         userProfileId: profile.id,
                //         type: total === 0 ? "seen" : "rewatched",
                //     });
                
                return;

            case "rating":
                await tx.orm.public.ProfileSeries
                    .upsert({
                        conflictOn: { userProfileId: profile.id, seriesId: series.id },
                        create: {
                            userProfileId: profile.id, 
                            seriesId: series.id,
                            rating: rating!
                        },
                        update: {
                            rating: rating!
                        }
                    })

                // await tx.orm.public.Activity
                //     .where({ userProfileId: profile.id, movieId: series.id, type: "rating" })
                //     .deleteAll();
                
                // await tx.orm.public.Activity
                //     .create({
                //         movieId: series.id,
                //         userProfileId: profile.id,
                //         type: updateType,
                //         rating: rating!
                //     });
                
                return;

            default:
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Could not determine activity to set",
                });
        }


        // await tx.orm.public.Activity
        //     .create({
        //         movieId: series.id,
        //         userProfileId: profile.id,
        //         type: updateType,
        //     });
    });

    revalidateTag(`profile-${profile.username}`, "max");
}


// export async function GetProfileMovie({
//   userId,
//   movieTMDBId,
// }: {
//   userId: string;
//   movieTMDBId: number;
// }) {
//     const profileMovie = await db.orm.public.ProfileMovie
//         .where((pm) => pm.userProfile.some((u) => u.userId.eq(userId)))
//         .where((pm) => pm.movie.some((m) => m.tmdbId.eq(movieTMDBId)))
//         .select("favoritedAt", "watchlistedAt", "seenAt", "seenCount", "rating")
//         .first();

//     return {
//         isFavorited: !!profileMovie?.favoritedAt,
//         isWatchlisted: !!profileMovie?.watchlistedAt,
//         isSeen: !!profileMovie?.seenAt,
//         seenCount: profileMovie?.seenCount,
//         rating: profileMovie?.rating,
//     };
// }


// export async function RemoveStatusFromProfileMovie({
//     userId,
//     movieTMDBId,
//     updateType
// }: {
//     userId: string;
//     movieTMDBId: number;
//     updateType: activityTypes;
// }) {
    
//     return await db.transaction(async (tx) => {
//         const [profile, movie] = await Promise.all([
//             tx.orm.public.UserProfile.where({ userId }).select("id", "username").first(),
//             tx.orm.public.Movie.where({ tmdbId: movieTMDBId }).select("id").first(),
//         ]);
    
//         if (!profile?.username) {
//             throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
//         }
    
//         if (!movie) {
//             throw new TRPCError({ code: "NOT_FOUND", message: "Movie not found" });
//         }
    
//         revalidateTag(`profile-${profile.username}`, "max");

//         if (updateType === "seen") {
//             const deleteRewatch = await tx.orm.public.Activity
//                 .where({ userProfileId: profile.id, movieId: movie.id, type: "rewatched" })
//                 .orderBy((a) => a.createdAt.desc())
//                 .delete();
            
//             if(deleteRewatch){
//                 await tx.orm.public.ProfileMovie
//                     .where({ userProfileId: profile.id, movieId: movie.id })
//                     .updateAll((p, { fns }) => ({
//                         seenCount: fns.raw`${p.seenCount} - 1`.returns('pg/int4@1'),
//                     }));
//                 return;
//             }
//         }

//         const clearField = {
//             favorited: { favoritedAt: null },
//             watchlisted: { watchlistedAt: null },
//             rating: { rating: null },

//         } as const;

//         if(updateType === "seen"){
//             await tx.orm.public.ProfileMovie
//                 .where({ userProfileId: profile.id, movieId: movie.id })
//                 .updateAll((p, { fns }) => ({
//                     seenCount: fns.raw`${p.seenCount} - 1`.returns('pg/int4@1'),
//                     seenAt: null,
//                 }));
//         }else{
//             await tx.orm.public.ProfileMovie
//                 .where({ userProfileId: profile.id, movieId: movie.id })
//                 .updateAll(clearField[updateType]);
//         }

//         // delete entry if cleared
//         await tx.orm.public.ProfileMovie
//             .where({ userProfileId: profile.id, movieId: movie.id })
//             .where((pm) => pm.favoritedAt.isNull())
//             .where((pm) => pm.watchlistedAt.isNull())
//             .where((pm) => pm.seenAt.isNull())
//             .where((pm) => pm.rating.isNull())
//             .deleteAll();

//         await tx.orm.public.Activity
//             .where({ userProfileId: profile.id, movieId: movie.id, type: updateType })
//             .deleteAll();
//     });
// }