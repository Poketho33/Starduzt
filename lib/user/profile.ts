import { prisma } from '@/prisma';
import { Prisma } from '@/prisma/generated/prisma/client';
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
        const profile = await prisma.userProfile.findFirst({
            where: userId 
            ? { userId } 
            : { 
                username: {
                    equals: username!,
                    mode: 'insensitive'
                },
            },
            select: {
                userId: true,
                username: true,

                bio: true,
                mood: true,
                obsession: true,
                personalSelection: {
                    orderBy: { order: 'asc' },
                    include: { movie: true }
                },
                favoriteMovies: true,
                watchList: true,

                user: {
                    select: {
                        image: true,
                    }
                },
            },
        });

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