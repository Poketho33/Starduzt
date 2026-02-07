import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/prisma";

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_BASE_URL,
    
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
        },
    },
});