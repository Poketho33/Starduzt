// import { prisma } from '@/prisma';
import { TRPCError } from "@trpc/server";
import { auth } from '@/lib/auth/server';

export async function UpdateSettings({
    userId,
    username,
    bio,
    mood,
    obsession,
}: {
    userId: string;
    username: string;
    bio: string;
    mood: string;
    obsession: {
        tmdbId: number,
        title: string,
        imgUrl: string | null,
    } | null;
}) {

    try {
        const movieRelation = obsession ?
        {
            connectOrCreate: {
                where: { tmdbId: obsession.tmdbId },
                create: {
                    tmdbId: obsession.tmdbId,
                    title: obsession.title,
                    imgURL: obsession.imgUrl,
                },
            },
        } : undefined;

        const { error } = await auth.updateUser({
            name: username,
        });

        if (error) throw error;

        await prisma.userProfile.upsert({
            where: { userId },
            update: { 
                username,
                bio,
                mood,
                obsession: obsession ? 
                movieRelation : {
                    disconnect: true
                },
            },
            create: { 
                userId: userId,
                username,
                bio, 
                mood,
                ...(obsession && { obsession: movieRelation }),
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
                    : "Unexpected server error",
        });
    }
}


export async function updatePersonalSelection({
    userId,
    deleteSelection,
    personalSelection,
} : {
    userId: string,
    deleteSelection?: number[] | null,
    personalSelection?:{
        order: number;
        movie: {
            tmdbId: number;
            title: string;
            imgURL?: string | null;
        };
    }[] | null
}) {
    if (personalSelection && personalSelection.length > 5) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Personal selection cannot exceed 5 items.",
        });
    }

    try {
        await prisma.$transaction(async (tx) => {
            const profile = await tx.userProfile.findFirst({
                where: { userId },
                select: { id: true },
            });

            if(!profile){
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "User profile not found",
                });
            }

            // remove void movies from personal selection
            if (deleteSelection && deleteSelection.length > 0) {
                await tx.userMovieSelection.deleteMany({
                    where: {
                        userProfileId: profile.id,
                        order: { in: deleteSelection },
                    },
                });
            }

            if(!personalSelection || personalSelection.length == 0) return { success: true };

            // upsert movies
            const movies = await Promise.all(
                personalSelection.map((item) =>
                    tx.movie.upsert({
                        where: { tmdbId: item.movie.tmdbId },
                        update: {
                            title: item.movie.title,
                            imgURL: item.movie.imgURL,
                        },
                        create: {
                            tmdbId: item.movie.tmdbId,
                            title: item.movie.title,
                            imgURL: item.movie.imgURL,
                        },
                    })
                )
            );

            const movieMap = new Map<number, string>(
                movies.map((movie) => [movie.tmdbId, movie.id])
            );

            // upsert user movie selections
            await Promise.all(
                personalSelection.map((item) => {
                    const movieId = movieMap.get(item.movie.tmdbId);
                    if (!movieId) {
                        throw new Error(`Failed to resolve database ID for tmdbId: ${item.movie.tmdbId}`);
                    }

                    return tx.userMovieSelection.upsert({
                        where: {
                            userProfileId_order: {
                                userProfileId: profile.id,
                                order: item.order,
                            },
                        },
                        update: {
                            movieId
                        },
                        create: {
                            userProfileId: profile.id,
                            order: item.order,
                            movieId,
                        },
                    });
                })
            );

            return { success: true };
        });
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