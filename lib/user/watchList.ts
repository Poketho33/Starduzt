import { prisma } from '@/prisma';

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
        //         watchList: {
        //             connect: { id: movie.id }
        //         }
        //     }
        // });

        await prisma.userProfile.upsert({
            where: { userId: userId },
            update: {
                 watchList: {
                    connect: { id: movie.id }
                 }
            },
            create: {
                userId: userId,
                watchList: {
                    connect: { id: movie.id }
                }
            }
        })

        return { success: true };
    } catch (error) {
        console.error('Error setting movie on watch list:', error);
        return { success: false, error };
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
        const profile = await prisma.userProfile.findUnique({
            where: { userId },
            include: {
                watchList: {
                    where: {
                        tmdbId: movieTMDBId,
                    },
                    select: { id: true },
                },
            },
        });

        return {
            success: true,
            isOnWatchList: (profile?.watchList.length ?? 0) > 0,
        };
    } catch (error) {
        console.error("Error getting movie on watch list:", error);
        return { success: false, error, isOnWatchList: false };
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
        await prisma.userProfile.update({
            where: { userId: userId },
            data: {
                watchList: {
                    disconnect: { tmdbId: movieTMDBId }
                }
            }
        });

        return { success: true };
    } catch (error) {
        console.error('Error removing movie on watch list:', error);
        return { success: false, error };
    }
}