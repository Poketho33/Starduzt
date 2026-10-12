import 'server-only'

import Image from 'next/image';
import { cache } from "react";
import { trpc } from "@/trpc/server";
import { TRPCError } from "@trpc/server";
import { notFound } from 'next/navigation';

import MovieCard from '@/components/MovieCard';

const getProfile = cache(async (username: string) => {
    try {
        return (await  trpc.user.getUserProfile({ username }));
    } catch (e) {
        if (e instanceof TRPCError && (e.code === "NOT_FOUND" || e.code === "BAD_REQUEST")) notFound();
        throw e;
    }
});

type paramsType = Promise<{ username: string }>;

export default async function UserPage({
    params,
}: {
    params: paramsType;
}) {
    const { username } = await params;
    const name = decodeURIComponent(username);

    const { userProfile, activities } = await getProfile(name);
    if (!userProfile) notFound();
    
    return (
        <div className='flex flex-col space-y-8 items-center xl:items-start pt-4 xl:pt-0'>

        </div>
    )
}