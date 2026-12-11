import "server-only";

import { db } from "@/prisma";

export async function GetNameTaken({
    username,
    userId
}: {
    username: string;
    userId: string;
}) {
    const profile = await db.orm.public.UserProfile
        .where((p) => p.username.ilike(username))
        .where((p) => p.userId.neq(userId))
        .select("username")
        .first();

    return{
        nameIsTaken: !!profile,
    };
}