import { prisma } from '@/prisma';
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
        const movie = await prisma.movie.upsert({
            where: { tmdbId: movieTMDBId },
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

        // const profile = await prisma.userProfile.upsert({
        //     where: { userId: userId },
        //     update: {},
        //     create: { userId: userId }
        // });

        // await prisma.userProfile.update({
        //     where: { id: profile.id },
        //     data: {
        //         favoriteMovies: {
        //             connect: { id: movie.id }
        //         }
        //     }
        // });

        // shortened the above into one db call
        await prisma.userProfile.upsert({
            where: { userId: userId },
            update: { 
                favoriteMovies: {
                    connect: { id: movie.id }
                }
            },
            create: {
                userId: userId,
                favoriteMovies: {
                    connect: { id: movie.id }
                }
            }
        })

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
        const profile = await prisma.userProfile.findUnique({
            where: { userId },
            include: {
                favoriteMovies: {
                    where: {
                        tmdbId: movieTMDBId,
                    },
                    select: { id: true },
                },
            },
        });

        return {
            success: true,
            isFavorite: (profile?.favoriteMovies.length ?? 0) > 0,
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
