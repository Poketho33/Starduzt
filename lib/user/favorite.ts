import { prisma } from '@/prisma';

export default async function SetFavoriteMovie({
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

        return { success: true, movie };
    } catch (error) {
        console.error('Error setting favorite movie:', error);
        return { success: false, error };
    }
}
