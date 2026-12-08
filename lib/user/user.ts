import "server-only";

import { db } from "@/prisma";

export async function GetUser({ userId, } : { userId: string; }) {
    return await db.orm.public.UserProfile
        .where({ userId })
        .select("id", "userId", "username", "image")
        .first();
}