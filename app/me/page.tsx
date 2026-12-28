import "server-only";

import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { caller } from "@/trpc/server";
import { connection } from "next/server";

import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Me redirect",
    robots: { index: false },
}

export default async function Me() {
    await connection();
    const { data } = await auth.getSession();
    if (!data?.user?.id) notFound();
    
    const profile = await caller.user.getUser();
    if (!profile?.username) notFound();

    redirect(`/users/${encodeURIComponent(profile.username)}`);
}