import { prisma } from '@/prisma';

export async function SetFavoriteMovie({
    userId,
    movieTMDBId,
    movieURL
}: {
    userId: string;
    movieTMDBId: number;
    movieURL: string | null;
}) {
    try {
        const movie = await prisma.movie.upsert({
            where: { tmdbId: movieTMDBId },
            update: {},
            create: {
                tmdbId: movieTMDBId,
                imgURL: movieURL
            }
        });

        const profile = await prisma.userProfile.upsert({
            where: { userId: userId },
            update: {},
            create: { userId: userId }
        });

        await prisma.userProfile.update({
            where: { id: profile.id },
            data: {
                favoriteMovies: {
                    connect: { id: movie.id }
                }
            }
        });

        return { success: true };
    } catch (error) {
        console.error('Error setting favorite movie:', error);
        return { success: false, error };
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
    } catch (error) {
        console.error("Error getting favorite movie:", error);
        return { success: false, error, isFavorite: false };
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
    } catch (error) {
        console.error('Error removing favorite movie:', error);
        return { success: false, error };
    }
}
