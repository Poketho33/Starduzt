// import "server-only";

// import { db } from "@/prisma";
// import { revalidateTag } from "next/cache";
// import { auth } from "../auth/server";
// import { TRPCError } from "@trpc/server";
// import { del } from "@vercel/blob";

// export async function DeleteUser({ userId, } : { userId: string; }) {
//     const profile = await db.orm.public.UserProfile
//         .where({ userId })
//         .select("id", "username", "image")
//         .first();

//     await auth.deleteUser();
        
//     if (!profile?.username) {
//         throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
//     }


//     if (profile.image && profile.image.startsWith(`https://h2zleukcj3l5m2ju.public.blob.vercel-storage.com/avatars/${userId}`)) {
//         await del(profile.image).catch((e) => {
//             console.error({
//                 code: "INTERNAL_SERVER_ERROR",
//                 message: "Avatar cleanup failed",
//                 cause: e,
//             });
//         }); 
//     }

    
//     revalidateTag(`profile-${profile.username}`, { expire: 0 });
// }