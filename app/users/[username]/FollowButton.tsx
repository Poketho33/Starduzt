'use client'

import { authClient } from "@/lib/auth/client";
import { trpc } from "@/trpc/client";

export default function FollowButton({ userId }: { userId: string }) {
    const { data: session } = authClient.useSession();

    if (session?.user?.id === userId) return null;

    const TRPC_FOLLOW_USER = trpc.user.followUser.useMutation();

    return (
        <button 
            onClick={() => TRPC_FOLLOW_USER.mutate({ userId })}
            className="block text-center hover:bg-gray-700 transition-colors duration-150 border-2 border-gray-600 mt-6 w-full py-2 rounded-xl text-sm max-w-70"
        >
            Follow
        </button>
    );
}