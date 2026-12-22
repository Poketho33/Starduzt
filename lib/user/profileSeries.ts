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
                const { total } = await tx.orm.public.Activity
                    .where({ userProfileId: profile.id, seriesId: series.id })
                    .where((a) => a.type.in(["seen", "rewatched"]))
                    .aggregate((a) => ({ total: a.count() }));
                    
                await tx.orm.public.ProfileSeries
                    .upsert({
                        conflictOn: { userProfileId: profile.id, seriesId: series.id },
                        create: {
                            userProfileId: profile.id, 
                            seriesId: series.id,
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
                        seriesId: series.id,
                        userProfileId: profile.id,
                        type: total === 0 ? "seen" : "rewatched",
                    });
                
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

                await tx.orm.public.Activity
                    .where({ userProfileId: profile.id, seriesId: series.id, type: "rating" })
                    .deleteAll();
                
                await tx.orm.public.Activity
                    .create({
                        seriesId: series.id,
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
                seriesId: series.id,
                userProfileId: profile.id,
                type: updateType,
            });
    });

    revalidateTag(`profile-${profile.username}`, "max");
}


export async function GetProfileSeries({
  userId,
  tmdbId,
}: {
  userId: string;
  tmdbId: number;
}) {
    const profileSeries = await db.orm.public.ProfileSeries
        .where((pm) => pm.userProfile.some((u) => u.userId.eq(userId)))
        .where((pm) => pm.series.some((m) => m.tmdbId.eq(tmdbId)))
        .select("favoritedAt", "watchlistedAt", "seenAt", "seenCount", "rating")
        .first();

    return {
        isFavorited: !!profileSeries?.favoritedAt,
        isWatchlisted: !!profileSeries?.watchlistedAt,
        isSeen: !!profileSeries?.seenAt,
        seenCount: profileSeries?.seenCount,
        rating: profileSeries?.rating,
    };
}


export async function RemoveStatusFromProfileSeries({
    userId,
    tmdbId,
    updateType
}: {
    userId: string;
    tmdbId: number;
    updateType: activityTypes;
}) {
    
    const profile = await db.orm.public.UserProfile
        .where({ userId })
        .select("id", "username")
        .include("profileSeries", (pm) =>
            pm
                .where((row) => row.series.some((s) => s.tmdbId.eq(tmdbId)))
                .combine({
                    series: pm
                        .where((row) => row.series.some((s) => s.tmdbId.eq(tmdbId)))
                        .select("seriesId"),
                })
        )
        .first();

    if (!profile?.username) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
    }

    const seriesId = profile.profileSeries?.series[0]?.seriesId;
    if (!seriesId) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Profile series not found" });
    }

    await db.transaction(async (tx) => {
        if (updateType === "seen") {
            const deleteRewatch = await tx.orm.public.Activity
                .where({ userProfileId: profile.id, seriesId: seriesId, type: "rewatched" })
                .orderBy((a) => a.createdAt.desc())
                .delete();
            
            if(deleteRewatch){
                await tx.orm.public.ProfileSeries
                    .where({ userProfileId: profile.id, seriesId: seriesId })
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
            await tx.orm.public.ProfileSeries
                .where({ userProfileId: profile.id, seriesId: seriesId })
                .updateAll((p, { fns }) => ({
                    seenCount: fns.raw`${p.seenCount} - 1`.returns('pg/int4@1'),
                    seenAt: null,
                }));
        }else{
            console.log(profile);
            console.log(seriesId);
            await tx.orm.public.ProfileSeries
                .where({ userProfileId: profile.id, seriesId: seriesId })
                .updateAll(clearField[updateType]);
        }

        // delete entry if cleared
        await tx.orm.public.ProfileSeries
            .where({ userProfileId: profile.id, seriesId: seriesId })
            .where((pm) => pm.favoritedAt.isNull())
            .where((pm) => pm.watchlistedAt.isNull())
            .where((pm) => pm.seenAt.isNull())
            .where((pm) => pm.rating.isNull())
            .deleteAll();

        await tx.orm.public.Activity
            .where({ userProfileId: profile.id, seriesId: seriesId, type: updateType })
            .deleteAll();

    });

    revalidateTag(`profile-${profile.username}`, "max");
}