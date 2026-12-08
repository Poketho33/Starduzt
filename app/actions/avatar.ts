"use server"

import { put, del } from "@vercel/blob";
import { auth } from '@/lib/auth/server';
import { getCurrentAvatarUrl, updateAvatarUrl } from "@/lib/user/avatar";
import { updateTag } from "next/cache";
import sharp from "sharp";

export async function uploadAvatar(formData: FormData) {
    const { data, error } = await auth.getSession();

    if (error) {
        console.error(error.message);
        throw new Error("Unauthorized");
    };
    if (!data?.user.id) throw new Error("Unauthorized");
    const userId = data.user.id;
    
    const previous = await getCurrentAvatarUrl({ userId: userId});
    if (!previous?.username) throw new Error("Unauthorized");

    // clean avatar input
    const file = formData.get("avatar");
    if (!(file instanceof File)) throw new Error("No file");
    if (file.size === 0 || file.size > 200 * 1024) throw new Error("Too large"); // check if compress worked by setting a max of 200 KB
    const input = Buffer.from(await file.arrayBuffer());

    let clean: Buffer;
    try {
        const meta = await sharp(input, { limitInputPixels: 2048 * 2048 }).metadata();
        if (!["webp", "jpeg", "png"].includes(meta.format ?? "")) throw new Error("format");

        clean = await sharp(input, { limitInputPixels: 2048 * 2048 })
            .rotate()
            .resize(512, 512, { fit: "cover" })
            .webp({ quality: 80 })
            .toBuffer();

    } catch {
        throw new Error("Unsupported image");
    }

    // make blob
    const blob = await put(`avatars/${userId}.webp`, clean, {
        access: 'public',
        addRandomSuffix: true,
        contentType: "image/webp",
    });

    // update url only in profile (not user)
    try {
        await updateAvatarUrl({ userId, imageUrl: blob.url});
    } catch (e) {
        // don't leave a blob behind if the write failed
        await del(blob.url).catch(() => {});
        throw e;
    }
    
    // delete previous blob 
    if (previous?.image && previous.image.startsWith(`https://h2zleukcj3l5m2ju.public.blob.vercel-storage.com/avatars/${userId}`)) {
        await del(previous.image).catch((e) => console.error("avatar cleanup failed", e));
    }

    updateTag(`profile-${previous.username}`);

    return blob.url;
}