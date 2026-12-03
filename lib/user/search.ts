import "server-only";

import { db } from "@/prisma";

export async function searchUserByName({ username } : { username: string }) {

    const escapeLike = (s: string) => s.replace(/[\\%_]/g, "\\$&");

    const profiles = await db.orm.public.UserProfile
        .where((p) => p.username.ilike(`${escapeLike(username)}%`))
        .select("username", "image", "bio")
        .orderBy((p) => p.username.asc())
        .limit(10)
        .all();

    return profiles;
}