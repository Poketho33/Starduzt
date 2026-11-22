import type { MetadataRoute } from 'next';
import { slugifyMovie } from "@/lib/tmdb/slugifyMovie";
import { getIndexableMovies, getPublicUsernames, BASE } from "@/lib/metadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [movies, profiles] = await Promise.all([getIndexableMovies(), getPublicUsernames()]);

    return [
        { url: BASE, changeFrequency: "daily", priority: 1 },

        
        // movies that are in db
        ...movies.map((m) => ({
            url: `${BASE}/movies/${slugifyMovie(m.title, m.tmdbId)}`,
            changeFrequency: "weekly" as const,
        })),
        
        // all users
        ...profiles.map((u) => ({ url: `${BASE}/users/${encodeURIComponent(u.username)}` })),
    ]
}