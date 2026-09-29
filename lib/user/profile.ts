import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";

export async function GetUserProfile({
    username,
    userId,
}: {
    username?: string;
    userId?: string;
}) {
    if (!userId && !username) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Either 'userId' or 'username' must be provided.",
        });
    }


    try {
        const profile = await db.orm.public.UserProfile
            .where((p) => 
                userId 
                ? p.userId.eq(userId)
                : p.username.ilike(username!)
            )
            .select("userId", "username", "image", "bio", "mood")
            .include("obsession", (o) =>
                o.select("tmdbId", "title", "imgURL")
            )
            .include("profileMovies", (pm) =>
                pm.combine({
                    favorites: pm
                        .where((p) => p.favoritedAt.isNotNull())
                        .orderBy((p) => p.favoritedAt.desc())
                        .select("favoritedAt")
                        .include("movie", (m) => m.select("tmdbId", "title", "imgURL"))
                        .limit(10),

                    watchlist: pm
                        .where((p) => p.watchlistedAt.isNotNull())
                        .orderBy((p) => p.watchlistedAt.desc())
                        .select("watchlistedAt")
                        .include("movie", (m) => m.select("tmdbId", "title", "imgURL"))
                        .limit(5),

                    seen: pm
                        .where((p) => p.seenAt.isNotNull())
                        .orderBy((p) => p.seenAt.desc())
                        .select("seenAt")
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
                .select("type")
                .include("movie", (m) => 
                    m.select("tmdbId", "title", "imgURL")
                )
                .limit(6)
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
            userProfile: profile,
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