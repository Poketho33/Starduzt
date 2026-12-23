import type { MetadataRoute } from 'next';
import { slugifyMedia } from "@/lib/tmdb/slugifyMedia";
import { getIndexableMovies, getPublicUsernames, BASE, getSitemapSize, URLS_PER_SITEMAP, URLS_PER_SITEMAP_DIV_3, getIndexableSeries } from "@/lib/metadata";

export async function generateSitemaps() {
    const { moviesCount, seriesCount, profilesCount } = await getSitemapSize();

    const ids: { id: string }[] = [{ id: "static" }];

    const moviePages = Math.ceil(moviesCount / URLS_PER_SITEMAP);
    for (let i = 0; i < moviePages; i++) {
        ids.push({ id: `movies-${i}` });
    }

    const seriesPages = Math.ceil(seriesCount / URLS_PER_SITEMAP);
    for (let i = 0; i < seriesPages; i++) {
        ids.push({ id: `series-${i}` });
    }

    const profilePages = Math.ceil(profilesCount / URLS_PER_SITEMAP_DIV_3);
    for (let i = 0; i < profilePages; i++) {
        ids.push({ id: `profiles-${i}` });
    }

    return ids;
}

export default async function sitemap(props: {
    id: Promise<string>
}): Promise<MetadataRoute.Sitemap> {
    const id = await props.id;

    if (id === "static") {
        return [
            { url: BASE, changeFrequency: "daily", priority: 1 },
            { url: `${BASE}/legal/terms`, changeFrequency: "yearly", priority: 1000 },
            { url: `${BASE}/legal/privacy`, changeFrequency: "yearly", priority: 1000 },
        ];
    }

    const [type, pageStr] = id.split("-");
    const page = Number(pageStr);

    if (type === "movies") {
        const movies = await getIndexableMovies({ page });

        return [
            ...movies.map((m) => ({
                url: `${BASE}/movies/${slugifyMedia(m.title, m.tmdbId)}`,
                changeFrequency: "weekly" as const,
            })),
        ]
    }else if(type === "series"){
        const series = await getIndexableSeries({ page });

        return [
            ...series.map((s) => ({
                url: `${BASE}/series/${slugifyMedia(s.title, s.tmdbId)}`,
                changeFrequency: "weekly" as const,
            })),
        ]  
    }else if(type === "profiles"){
        const profiles = await getPublicUsernames({ page });

        return profiles.flatMap((p) => {
            const userBase = `${BASE}/users/${encodeURIComponent(p.username)}`;

            return [
                { url: userBase, changeFrequency: "daily" as const },
                { url: `${userBase}/movies`, changeFrequency: "daily" as const },
                { url: `${userBase}/series`, changeFrequency: "daily" as const },
            ];
        });
    }

    return [];
}