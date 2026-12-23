import 'server-only';

import { db } from "@/prisma";
import { cacheLife, cacheTag } from "next/cache";

export const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.starduzt.dev";

export const URLS_PER_SITEMAP = 50000;
export const URLS_PER_SITEMAP_DIV_3 = 16666;


export async function getSitemapSize() {
    "use cache";
    cacheLife("hours");
    cacheTag("sitemap");

    const [movies, series, profiles] = await Promise.all([
        db.orm.public.Movie.aggregate((a) => ({ total: a.count() })),
        db.orm.public.Series.aggregate((a) => ({ total: a.count() })),
        db.orm.public.UserProfile.aggregate((a) => ({ total: a.count() })),
    ]);

    return { moviesCount: movies.total, seriesCount: series.total, profilesCount: profiles.total };
}

type Props = {
    page: number;
}

export async function getIndexableMovies({ page } : Props) {
    "use cache";
    cacheLife("hours");
    cacheTag("sitemap");

    return db.orm.public.Movie
        .select("tmdbId", "title")
        .orderBy((a) => a.tmdbId.asc())
        .limit(URLS_PER_SITEMAP)
        .offset(page * URLS_PER_SITEMAP)
        .all();
}

export async function getIndexableSeries({ page } : Props) {
    "use cache";
    cacheLife("hours");
    cacheTag("sitemap");

    return db.orm.public.Series
        .select("tmdbId", "title")
        .orderBy((a) => a.tmdbId.asc())
        .limit(URLS_PER_SITEMAP)
        .offset(page * URLS_PER_SITEMAP)
        .all();
}

export async function getPublicUsernames({ page } : Props) {
    "use cache";
    cacheLife("hours");
    cacheTag("sitemap");

    return db.orm.public.UserProfile
        .select("username")
        .orderBy((a) => a.id.asc())
        .limit(URLS_PER_SITEMAP_DIV_3)
        .offset(page * URLS_PER_SITEMAP_DIV_3)
        .all();
}