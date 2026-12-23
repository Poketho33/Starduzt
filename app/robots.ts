import type { MetadataRoute } from 'next'
import { generateSitemaps } from "./sitemap";
import { BASE } from "@/lib/metadata";

export default async function robots(): Promise<MetadataRoute.Robots> {
    if (process.env.VERCEL_ENV !== "production") {
        return { rules: { userAgent: "*", disallow: "/" } };
    }

    const sitemaps = await generateSitemaps();

    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/admin/', '/login', '/settings', '/api/', '/me'],
        },
        sitemap: sitemaps.map(({ id }) => `${BASE}/sitemap/${id}.xml`),
    }
}