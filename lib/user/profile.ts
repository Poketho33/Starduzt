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
            .include("favoriteMovies", (fm) =>
                fm.include("movie", (m) =>
                    m.select("tmdbId", "title", "imgURL")
                )
            )
            .include("watchListMovies", (wm) => 
                wm.include("movie", (m) => 
                    m.select("tmdbId", "title", "imgURL")
                )
            )
            .include("personalSelection", (ps) => 
                ps
                .orderBy((p) => p.order.asc())
                .select("order")
                .include("movie", (m) => 
                    m.select("tmdbId", "title", "imgURL")
                ),
            )
            .include("activities", (al) => 
                al
                .orderBy((a) => a.createdAt.desc())
                .select("type")
                .include("movie", (m) => 
                    m.select("tmdbId", "title", "imgURL")
                )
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