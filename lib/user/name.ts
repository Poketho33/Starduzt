import "server-only";

import { db } from "@/prisma";
import { TRPCError } from "@trpc/server";

export async function GetNameTaken({
    username,
    userId
}: {
    username: string;
    userId: string;
}) {
    try{
        const profile = await db.orm.public.UserProfile
            .where((p) => p.username.ilike(username))
            .where((p) => p.userId.neq(userId))
            .select("username")
            .first();

        return{
            nameIsTaken: !!profile,
        };
    }
    catch (error: unknown){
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