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
    if (!data?.user) throw new Error("Unauthorized");
    const userId = data.user.id;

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

    const previous = await getCurrentAvatarUrl({ userId: data.user.id});

    if(!previous) throw new Error("Unauthorized");
    
    const blob = await put(`avatars/${data.user.id}.webp`, clean, {
        access: 'public',
        addRandomSuffix: true,
        contentType: "image/webp",
    });

    try {
        await updateAvatarUrl({ userId, imageUrl: blob.url, previousUrl: previous.image });
    } catch (e) {
        // don't leave an blob behind if the write failed
        await del(blob.url).catch(() => {});
        throw e;
    }
    
    if (previous?.image && previous.image.startsWith(`https://h2zleukcj3l5m2ju.public.blob.vercel-storage.com/avatars/${userId}`)) {
        await del(previous.image).catch((e) => console.error("avatar cleanup failed", e));
    }

    updateTag(`profile-${data.user.name}`);

    return blob.url;
}