import "server-only";

import { db } from "@/prisma";

export async function searchUserByName({ username } : { username: string }) {

    const profiles = await db.orm.public.UserProfile
        .where((p) => p.username.ilike(`${username}%`))
        .select("username", "image", "bio")
        .orderBy((p) => p.username.asc())
        .limit(10)
        .all();

    return profiles;
}