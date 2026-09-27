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
        // const profile = await db.orm.public.UserProfile
        //     .where((p) => 
        //         userId 
        //         ? p.userId.eq(userId)
        //         : p.username.ilike(username!)
        //     )
        // .select("userId", "username", "image", "bio", "mood")
        // .include("obsession")
        // .include("favoriteMovies")
        // .include("watchListMovies")
        // .include("personalSelection")
        // .first();

        // // Single relation
        // obsession: p.obsession().select("id", "imgURL", "title", "tmdbId"),

        // // Join table relation -> specify nested movie selection
        // favoriteMovies: p.favoriteMovies().select((fm) => ({
        // movie: fm.movie().select("id", "tmdbId", "title", "imgURL"),
        // })),

        // // Apply the same pattern for watchlist
        // watchListMovies: p.watchListMovies().select((wm) => ({
        // movie: wm.movie().select("id", "tmdbId", "title", "imgURL"),
        // })),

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
                .select("order")
                .orderBy((p) => p.order.asc())
                .include("movie", (m) => 
                    m.select("tmdbId", "title", "imgURL")
                ),
            )
            .first();

        // {
        //     select: {
        //         userId: true,
        //         username: true,
        //         image: true,

        //         bio: true,
        //         mood: true,
        //         obsession: true,
        //         personalSelection: {
        //             orderBy: { order: 'asc' },
        //             include: { movie: true }
        //         },
        //         favoriteMovies: true,
        //         watchList: true,
        //     },
        // });

        console.log(profile);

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