import "server-only";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { trpc } from "@/trpc/server";
import { connection } from "next/server";

import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Me redirect",
    robots: { index: false },
}

export default async function Me() {
    await connection();
    const { data } = await auth.getSession();
    if (!data?.user?.id) redirect("/login");
    
    const profile = await trpc.user.getUser();
    if (!profile?.username) redirect("/login");

    redirect(`/users/${encodeURIComponent(profile.username)}`);
}