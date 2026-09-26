import { db } from "@/prisma";
// import { prisma } from "@/prisma";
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

        console.log(movie);

        await db.orm.public.FavoriteMovies.upsert({
            conflictOn: {
                a: movie.id,
                b: userId,
            },
            create: {
                a: movie.id,
                b: userId,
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
        const movie = await db.orm.public.Movie
            .where({ tmdbId: movieTMDBId })
            .select("id")
            .first();

        if (!movie) {
            return {
                success: true,
                isFavorite: false,
            };
        }

        const profile = await db.orm.public.UserProfile
            .where({ userId: userId.trim().toLowerCase() })
            .select("id")
            .first();

        // if (!profile) {
        //     throw new TRPCError
        // }

        const favorite = await db.orm.public.FavoriteMovies
            .where({ a: movie.id, b: profile?.id })
            .first();
        
        return {
            success: true,
            isFavorite: Boolean(favorite),
        };
    } catch (error: unknown) {
        console.error("Full error details:", error);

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
        await prisma.userProfile.update({
            where: { userId: userId },
            data: {
                favoriteMovies: {
                    disconnect: { tmdbId: movieTMDBId }
                }
            }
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
