import { prisma } from '@/prisma';
import { TRPCError } from "@trpc/server";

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
        await prisma.user.update({
            where: { id: userId },
            data: { name: username }
        });

        // if(obsession){
        //     const movie = await prisma.movie.upsert({
        //         where: { tmdbId: obsession.tmdbId },
        //         update: { 
        //             imgURL: obsession.imgUrl,
        //             title: obsession.title,
        //         },
        //         create: {
        //             tmdbId: obsession.tmdbId,
        //             title: obsession.title,
        //             imgURL: obsession.imgUrl
        //         }
        //     });
        // }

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

        await prisma.userProfile.upsert({
            where: { userId: userId },
            update: { 
                bio: bio,
                mood: mood,
                obsession: obsession ? 
                movieRelation : {
                    disconnect: true
                },
            },
            create: { 
                user: { connect: { id: userId } },
                bio: bio, 
                mood: mood,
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