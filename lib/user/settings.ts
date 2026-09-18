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
    obsession: string;
}) {
    try {
        await prisma.user.update({
            where: { id: userId },
            data: { 
                name: username,
            }
        });

        if(obsession != ""){

        }

        await prisma.userProfile.upsert({
            where: { userId: userId },
            update: { 
                bio: bio,
                mood: mood,
                movieId: obsession,
            },
            create: { userId: userId, bio: bio, mood: mood }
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