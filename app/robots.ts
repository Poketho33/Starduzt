import type { MetadataRoute } from 'next'
 
import { BASE } from "@/lib/metadata";

export default function robots(): MetadataRoute.Robots {
    if (process.env.VERCEL_ENV !== "production") {
        return { rules: { userAgent: "*", disallow: "/" } };
    }

    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/admin/', '/login', '/settings', '/api/', '/me'],
        },
        sitemap: `${BASE}/sitemap.xml`,
    }
}