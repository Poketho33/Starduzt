'use client'

import { authClient } from "@/lib/auth/client";
import { trpc } from "@/trpc/client";
import { useEffect, useState } from "react";

export default function FollowButton({ userId }: { userId: string }) {
    const utils = trpc.useUtils();
    const { data: session, isPending: isSessionPending } = authClient.useSession();
    
    const isOwnProfile = session?.user?.id === userId;
    const isLoggedIn = !!session?.user?.id;

    const { data, isPending } = trpc.user.isFollowingUser.useQuery(
        { userId },
        { enabled: isLoggedIn && !isOwnProfile }
    );
    
    const TRPC_FOLLOW_USER = trpc.user.followUser.useMutation({
        onError: () => setIsFollowing(false),
        onSuccess: () => utils.user.isFollowingUser.invalidate({ userId }),
    });
    const TRPC_UNFOLLOW_USER = trpc.user.unfollowUser.useMutation({
        onError: () => setIsFollowing(true),
        onSuccess: () => utils.user.isFollowingUser.invalidate({ userId }),
    });

    const [isFollowing, setIsFollowing] = useState(false);

    useEffect(() => {
        if (data !== undefined) {
            setIsFollowing(data);
        }
    }, [data]);

    function handleFavoriteToggle() {
        const nextIsFollowing = !isFollowing;
        setIsFollowing(nextIsFollowing);

        if (nextIsFollowing) {
            TRPC_FOLLOW_USER.mutate({ userId });
        } else {
            TRPC_UNFOLLOW_USER.mutate({ userId });
        }
    }
    
    if (isSessionPending || !isLoggedIn || isOwnProfile || isPending) return null;

    const isMutating = TRPC_FOLLOW_USER.isPending || TRPC_UNFOLLOW_USER.isPending;

    return (
        <button 
            onClick={handleFavoriteToggle}
            disabled={isMutating}
            className="block text-center hover:bg-gray-700 disabled:opacity-60 transition-colors duration-150 border-2 border-gray-600 mt-6 w-full py-2 rounded-xl text-sm max-w-70"
        >
            {isFollowing ? "unfollow" : "follow"}
        </button>
    );
}