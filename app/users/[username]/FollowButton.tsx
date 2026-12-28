'use client'

import { authClient } from "@/lib/auth/client";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';

export default function FollowButton({ userId }: { userId: string }) {
    const trpc = useTRPC();
    const queryClient = useQueryClient();

    const { data: session, isPending: isSessionPending } = authClient.useSession();
    const isOwnProfile = session?.user?.id === userId;
    const isLoggedIn = !!session?.user?.id;

    const isFollowingKey = trpc.user.isFollowingUser.queryKey({ userId });

    const { data: isFollowing, isPending } = useQuery(
        trpc.user.isFollowingUser.queryOptions(
            { userId },
            { enabled: isLoggedIn && !isOwnProfile }
        )
    );

    const makeToggleOptions = (nextValue: boolean) => ({
        scope: { id: `follow-user-${userId}` },
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: isFollowingKey });
            const previous = queryClient.getQueryData<boolean>(isFollowingKey);
            queryClient.setQueryData(isFollowingKey, nextValue);
            return { previous };
        },
        onError: (_err: unknown, _vars: unknown, context?: { previous?: boolean }) => {
            if (context?.previous !== undefined) {
                queryClient.setQueryData(isFollowingKey, context.previous);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: isFollowingKey });
            // refresh profile sidebar
            queryClient.invalidateQueries({ queryKey: trpc.user.getUserProfile.queryKey() });
        },
    });
    
    const TRPC_FOLLOW_USER = useMutation(
        trpc.user.followUser.mutationOptions(makeToggleOptions(true))
    );
    const TRPC_UNFOLLOW_USER = useMutation(
        trpc.user.unfollowUser.mutationOptions(makeToggleOptions(false))
    );

    function handleFollowToggle() {
        if (isFollowing) {
            TRPC_UNFOLLOW_USER.mutate({ userId });
        } else {
            TRPC_FOLLOW_USER.mutate({ userId });
        }
    }
    
    if (isSessionPending || !isLoggedIn || isOwnProfile || isPending) return null;

    const isMutating = TRPC_FOLLOW_USER.isPending || TRPC_UNFOLLOW_USER.isPending;

    return (
        <button 
            onClick={handleFollowToggle}
            disabled={isMutating}
            className="block text-center hover:bg-gray-700 disabled:opacity-60 transition-colors duration-150 border-2 border-gray-600 mt-6 w-full py-2 rounded-xl text-sm max-w-70"
        >
            {isFollowing ? "unfollow" : "follow"}
        </button>
    );
}