import "server-only";

import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";
import { revalidateTag } from "next/cache";

export async function FollowUser({
    userId,
    userIdToFollow,
}: {
    userId: string;
    userIdToFollow: string;
}) {
    const [currentProfile, profileToFollow] = await Promise.all([
        db.orm.public.UserProfile
            .where({ userId })
            .select("id", "username")
            .first(),
        db.orm.public.UserProfile
            .where({ userId: userIdToFollow })
            .select("id", "username")
            .first(),
    ]);

    if (!currentProfile?.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
    }

    if (!profileToFollow?.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User to follow not found" });
    }

    if (currentProfile.id === profileToFollow.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot follow yourself" });
    }

    await db.orm.public.UserFollow.create({
        followerId: currentProfile.id,
        followingId: profileToFollow.id,
    });

    revalidateTag(`profile-${profileToFollow.username}`, "max");
    revalidateTag(`profile-${currentProfile.username}`, "max");
}

export async function UnfollowUser({
    userId,
    userIdToFollow,
}: {
    userId: string;
    userIdToFollow: string;
}) {
    const [currentProfile, profileToFollow] = await Promise.all([
        db.orm.public.UserProfile
            .where({ userId })
            .select("id", "username")
            .first(),
        db.orm.public.UserProfile
            .where({ userId: userIdToFollow })
            .select("id", "username")
            .first(),
    ]);

    if (!currentProfile?.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
    }

    if (!profileToFollow?.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User to follow not found" });
    }

    if (currentProfile.id === profileToFollow.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot follow yourself" });
    }

    const removal = await db.orm.public.UserFollow
        .where({
            followerId: currentProfile.id,
            followingId: profileToFollow.id,
        })
        .delete();

    if(!removal){
        throw new TRPCError({ code: "BAD_REQUEST", message: "UserFollow could not be found" });
    }

    revalidateTag(`profile-${profileToFollow.username}`, "max");
    revalidateTag(`profile-${currentProfile.username}`, "max");
}

export async function IsFollowingUser({
    userId,
    userIdToFollow,
} : {
    userId: string;
    userIdToFollow: string;
}) {
    const [currentProfile, profileToFollow] = await Promise.all([
        db.orm.public.UserProfile
            .where({ userId })
            .select("id", "username")
            .first(),
        db.orm.public.UserProfile
            .where({ userId: userIdToFollow })
            .select("id", "username")
            .first(),
    ]);

    if (!currentProfile?.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
    }

    if (!profileToFollow?.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User to follow not found" });
    }

    if (currentProfile.id === profileToFollow.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot follow yourself" });
    }

    const isFollowing = await db.orm.public.UserFollow
        .where({
            followerId: currentProfile.id,
            followingId: profileToFollow.id,
        })
        .first();

    return !!isFollowing;
}