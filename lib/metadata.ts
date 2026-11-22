import 'server-only';

import { db } from "@/prisma";
import { cacheLife } from "next/cache";

export const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://starduzt.vercel.app";

export async function getIndexableMovies() {
    "use cache";
    cacheLife("hours");

    return db.orm.public.Movie
        .select("tmdbId", "title")
        .orderBy((a) => a.tmdbId.asc())
        .limit(25000)
        .all();
}

export async function getPublicUsernames() {
    "use cache";
    cacheLife("hours");

    return db.orm.public.UserProfile
        .select("username")
        .orderBy((a) => a.id.asc())
        .limit(24999)
        .all();
}