import { betterAuth } from "better-auth";
import { username } from "better-auth/plugins";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/prisma";
import { createHash } from "node:crypto";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql", 
    }),

    emailAndPassword: {
        enabled: false,
    },
    socialProviders: {
        github: {
            clientId: process.env.GITHUB_CLIENT_ID as string,
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string,

            // save email as hash and add @anonymous.local
            // // only save username
            // mapProfileToUser: (profile) => {
            //     const emailHash = createHash("sha256")
            //         .update(profile.email.toLowerCase().trim())
            //         .digest("hex");

            //     return {
            //         email: `${emailHash}@anonymous.local`,

            //         name: profile.login,
            //     };
            // },
        },
    },
    // plugins: [username()],
});