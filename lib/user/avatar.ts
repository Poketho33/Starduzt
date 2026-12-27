import "server-only"

import { db } from "@/prisma"

type Props = {
    userId: string;
    imageUrl: string;
}

export async function updateAvatarUrl({ userId, imageUrl } : Props){
    return await db.orm.public.UserProfile
        .where({ userId: userId, })
        .updateFirst({ image: imageUrl});
}

export async function getCurrentAvatarUrl({ userId } : {userId: string}){
    return await db.orm.public.UserProfile
        .where({ userId: userId, })
        .select("image", "username")
        .first();
}