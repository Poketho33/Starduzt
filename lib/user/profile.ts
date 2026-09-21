import { prisma } from '@/prisma';
import { TRPCError } from "@trpc/server";

export async function GetUserProfile({
    username,
}: {
    username: string;
}) {
    try {
        const profile = await prisma.user.findFirst({
            where: { 
                name: {
                    equals: username,
                    mode: 'insensitive'
                },
            },
            select: {
                id: true,
                name: true,
                image: true,
                profile: {
                    select: {
                        bio: true,
                        mood: true,
                        obsession: true,
                        personalSelection: {
                            orderBy: { order: 'asc' },
                            include: { movie: true }
                        },
                        favoriteMovies: true,
                        watchList: true,
                    },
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