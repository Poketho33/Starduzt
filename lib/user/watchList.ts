import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";

export async function SetWatchListMovie({
    userId,
    movieTMDBId,
    movieTitle,
    movieURL
}: {
    userId: string;
    movieTMDBId: number;
    movieTitle: string;
    movieURL: string | null;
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

        return await db.transaction(async (tx) => { 
            // maybe the profile doesnt have to be fetched and the favorite insert can be one call?
            const profile = await tx.orm.public.UserProfile
                .where({ userId })
                .select("id")
                .first();
    
            if(!profile){
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "User not found",
                });
            }
    
            const exists = await tx.orm.public.WatchListMovies
                .where({ a: movie.id, b: profile.id })
                .first();

            if (exists) {
                return { success: true };
            }

            await tx.orm.public.WatchListMovies
                .upsert({
                    conflictOn: { a: movie.id, b: profile.id },
                    create: { 
                        a: movie.id, 
                        b: profile.id 
                    },
                    update: {},
                });

            await tx.orm.public.Activity
                .create({
                    movieId: movie.id,
                    userProfileId: profile.id,
                    type: "watchlisted",
                });
        });

    } catch (error) {
        if (error instanceof TRPCError) {
            throw error;
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
                error instanceof Error
                    ? error.message
                    : "Unexpected TMDb API error",
        });
    }
}



export async function GetWatchListMovie({
    userId,
    movieTMDBId,
}: {
    userId: string;
    movieTMDBId: number;
}) {
    try {
        const watchlist = await db.orm.public.WatchListMovies
            .where((wlm) => wlm.userProfile.some((up) => up.userId.eq(userId)))
            .where((wlm) => wlm.movie.some((m) => m.tmdbId.eq(movieTMDBId)))
            .select("a")
            .first();

        return {
            success: true,
            isOnWatchList: watchlist !== null,
        };
    } catch (error) {
        if (error instanceof TRPCError) {
            throw error;
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
                error instanceof Error
                    ? error.message
                    : "Unexpected TMDb API error",
        });
    }
}
  

export async function RemoveWatchListMovie({
    userId,
    movieTMDBId,
}: {
    userId: string;
    movieTMDBId: number;
}) {
    try {
        return await db.transaction(async (tx) => { 
            await tx.orm.public.WatchListMovies
                .where((wlm) => wlm.userProfile.some((up) => up.userId.eq(userId)))
                .where((wlm) => wlm.movie.some((m) => m.tmdbId.eq(movieTMDBId)))
                .deleteAll();
            
            await tx.orm.public.Activity
                .where((wlm) => wlm.userProfile.some((up) => up.userId.eq(userId)))
                .where((wlm) => wlm.movie.some((m) => m.tmdbId.eq(movieTMDBId)))
                .where((wlm) => wlm.type.eq("watchlisted"))
                .deleteAll();
        });
        
    } catch (error) {
        if (error instanceof TRPCError) {
            throw error;
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
                error instanceof Error
                    ? error.message
                    : "Unexpected TMDb API error",
        });
    }
}