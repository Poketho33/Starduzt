import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";

export async function SetFavoriteMovie({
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

        // maybe the profile doesnt have to be fetched and the favorite insert can be one call?
        const profile = await db.orm.public.UserProfile
            .where({ userId })
            .select("id")
            .first();

        if(!profile){
            throw new TRPCError({
                code: "NOT_FOUND",
                message: "User not found",
            });
        }

        await db.orm.public.FavoriteMovies
            .upsert({
                conflictOn: { a: movie.id, b: profile.id },
                create: {
                    a: movie.id,
                    b: profile.id,
                },
                update: {}, 
            });


        return { success: true };
    } catch (error: unknown) {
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



export async function GetFavoriteMovie({
    userId,
    movieTMDBId,
}: {
    userId: string;
    movieTMDBId: number;
}) {
    try {
        const favorite = await db.orm.public.FavoriteMovies
            .where((f) => f.userProfile.some((u) => u.userId.eq(userId)))
            .where((f) => f.movie.some((m) => m.tmdbId.eq(movieTMDBId)))
            .select("a")
            .first();
        
        return {
            success: true,
            isFavorite: favorite !== null,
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
                    : "Unexpected TMDb API error",
        });
    }
}
  

export async function RemoveFavoriteMovie({
    userId,
    movieTMDBId,
}: {
    userId: string;
    movieTMDBId: number;
}) {
    try {
        await db.orm.public.FavoriteMovies
            .where((f) => f.userProfile.some((u) => u.userId.eq(userId)))
            .where((f) => f.movie.some((m) => m.tmdbId.eq(movieTMDBId)))
            .deleteAll();

        return { success: true };
    } catch (error: unknown) {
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
