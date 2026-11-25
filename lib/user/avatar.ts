import "server-only"

import { db } from "@/prisma"
import { auth } from "../auth/server";

type Props = {
    userId: string;
    imageUrl: string;
    previousUrl: string | null;
}

export async function updateAvatarUrl({ userId, imageUrl, previousUrl } : Props){
    await db.orm.public.UserProfile
        .where({ userId: userId, })
        .update({ image: imageUrl});
    
    const { error } = await auth.updateUser({
        image: imageUrl
    });

    if (error) {
        // roll back on error
        await db.orm.public.UserProfile
            .where({ userId })
            .update({ image: previousUrl })
            .catch((e) => console.error("avatar rollback failed", e));
        throw new Error(error.message);
    }
}



export async function getCurrentAvatarUrl({ userId } : {userId: string}){
    return await db.orm.public.UserProfile
        .where({ userId: userId, })
        .select("image")
        .first();
}