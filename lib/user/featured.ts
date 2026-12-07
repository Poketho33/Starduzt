import 'server-only';

import { db } from "@/prisma";
import { cacheLife } from "next/cache";

// can be changed to something like most recent comments or reviews
export async function getFeaturedUsers(){
    "use cache";
    cacheLife("minutes");
    // await sleep(5000); // test home page loader
    
    return await db.orm.public.UserProfile
        .where({ canBeFeatured: true })
        .select("username", "image")
        .orderBy((p) => p.createdAt.desc())
        .limit(8)
        .all();
}