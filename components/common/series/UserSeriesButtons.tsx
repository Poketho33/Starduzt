'use client';

import { useQuery, useMutation, useIsMutating, useQueryClient } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { authClient } from "@/lib/auth/client";
import { useEffect, useState } from 'react';
import { useRouter } from "next/navigation";

import FavoriteButton from '@/components/movieButtons/favorite';
import WatchlistButton from "@/components/movieButtons/watchlist";
import SeenButton from "@/components/movieButtons/seen";
import RatingButton from "@/components/movieButtons/rating";

type HeaderProps = {
    seriesId: number;
};

export default function UserSeriesButtons({ seriesId } : HeaderProps) {
    const trpc = useTRPC();
    const router = useRouter();
    const queryClient = useQueryClient();

    const { data: session, isPending: isSessionPending } = authClient.useSession();
    const isLoggedIn = !!session;

    function requireAuth(): boolean {
        if (isLoggedIn) return true;
        // maybe add redirect back to page
        router.push("/login");
        return false;
    }

    const profileSeriesKey = trpc.user.getProfileSeries.queryKey({ tmdbId: seriesId });
    const isMutating = useIsMutating();

    const mutationOptions = {
        // mutations with the same scope id run one after another, in click order
        scope: { id: `profile-series-${seriesId}` },
        onMutate: async () => {
            // stop in-flight refetches from landing with stale data
            await queryClient.cancelQueries({ queryKey: profileSeriesKey });
        },
        onSettled: () => {
            // the current mutation still counts, so <= 1 means "I'm the last one"
            if (queryClient.isMutating() <= 1) {
                queryClient.invalidateQueries({ queryKey: profileSeriesKey });
            }
        },
    };

    // TRPC user states
    const TRPC_SET_STATUS_IN_PROFILE_SERIES = useMutation(trpc.user.setStatusInProfileSeries.mutationOptions(mutationOptions));
    const TRPC_REMOVE_STATUS_FROM_PROFILE_SERIES = useMutation(trpc.user.removeStatusFromProfileSeries.mutationOptions(mutationOptions));

    const { 
        data: data_profile, isLoading: isLoading_profile, isFetching 
    } = useQuery(trpc.user.getProfileSeries.queryOptions( { tmdbId: seriesId }, { enabled: !!session && !!seriesId }));

    // Button states
    const [favorite, setFavorite] = useState(false);
    const [seen, setSeen] = useState(false);
    const [seenCount, setSeenCount] = useState(0);
    const [watchlist, setWatchlist] = useState(false);
    const [rating, setRating] = useState<number | null>(null);

    useEffect(() => {
        // local state is the source of truth while the user is clicking
        if (isMutating > 0 || isFetching) return;
        if (data_profile) {
            setFavorite(data_profile.isFavorited);
            setWatchlist(data_profile.isWatchlisted);
            setSeen(data_profile.isSeen);
            setSeenCount(data_profile.seenCount ?? 0);
            setRating(data_profile.rating ?? null);
        }
    }, [data_profile, isMutating, isFetching]);


    // Button Toggles
    function handleFavoriteToggle() {
        if (!requireAuth()) return;

        const nextFavorite = !favorite;
        setFavorite(nextFavorite);
        if (nextFavorite) {
            TRPC_SET_STATUS_IN_PROFILE_SERIES.mutate({ tmdbId: seriesId, updateType: "favorited" });
        } else {
            TRPC_REMOVE_STATUS_FROM_PROFILE_SERIES.mutate({ tmdbId: seriesId, updateType: "favorited" });
        }
    }

    function handleWatchlistToggle() {
        if (!requireAuth()) return;

        const nextWatchlist = !watchlist;
        setWatchlist(nextWatchlist);
        if (nextWatchlist) {
            TRPC_SET_STATUS_IN_PROFILE_SERIES.mutate({ tmdbId: seriesId, updateType: "watchlisted" });
        } else {
            TRPC_REMOVE_STATUS_FROM_PROFILE_SERIES.mutate({ tmdbId: seriesId, updateType: "watchlisted" });
        }
    }

    function handleSeenToggle() {
        if (!requireAuth()) return;

        const currentCount = Math.max(0, seenCount);

        if(currentCount > 1){
            setSeenCount(currentCount - 1);
            TRPC_REMOVE_STATUS_FROM_PROFILE_SERIES.mutate({
                tmdbId: seriesId,
                updateType: "seen",
            });
        }else if(currentCount === 1){
            setSeenCount(0);
            setSeen(false);
            TRPC_REMOVE_STATUS_FROM_PROFILE_SERIES.mutate({
                tmdbId: seriesId,
                updateType: "seen",
            });
        }else {
            setSeenCount(1);
            setSeen(true);
            TRPC_SET_STATUS_IN_PROFILE_SERIES.mutate({
                tmdbId: seriesId,
                updateType: "seen",
            });
        }
    }

    function handleSeenLongPress() {
        if (!requireAuth()) return;
        if(!seen) return;

        setSeenCount((c) => c + 1);
        TRPC_SET_STATUS_IN_PROFILE_SERIES.mutate({
            tmdbId: seriesId,
            updateType: "seen",
        });
    }

    function handleRate(next: number) {
        if (!requireAuth()) return;

        setRating(next);

        // currently no option to set rating to 0 or NULL, might add later
        TRPC_SET_STATUS_IN_PROFILE_SERIES.mutate({ tmdbId: seriesId, updateType: "rating", rating: next });
    }

    const isWaitingForInitialData =
        isSessionPending ||
        (!!session && isLoading_profile && !data_profile);
    
    if (isWaitingForInitialData) {
        return (
            <div
                aria-hidden="true"
                className="my-5 relative flex gap-x-4"
            >
                <div className="size-11 bg-gray-700 rounded-md animate-pulse" />
                <div className="size-11 bg-gray-700 rounded-md animate-pulse" />
                <div className="size-11 bg-gray-700 rounded-md animate-pulse" />
                <div className="size-11 bg-gray-700 rounded-md animate-pulse" />
            </div>
        );
    }

    return (
        <div className="my-5 relative flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-x-4">
                {/* Favorite */}
                <div className="relative group">
                    {!isLoggedIn && (
                        <div className="absolute -top-10 left-[70px] -translate-x-1/2 whitespace-nowrap rounded bg-black px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
                            Log in to favorite series
                        </div>
                    )}
                    <div>
                        <FavoriteButton favorite={favorite} onToggle={handleFavoriteToggle} />
                    </div>
                </div>

                {/* Watchlist */}
                <div className="relative group">
                    {!isLoggedIn && (
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
                            Log in to watchlist series
                        </div>
                    )}
                    <div>
                        <WatchlistButton watchlist={watchlist} onToggle={handleWatchlistToggle} />
                    </div>
                </div>

                {/* Seen */}
                <div className="relative group">
                    {!isLoggedIn && (
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
                            Log in to set series as watched
                        </div>
                    )}
                    <div>
                        <SeenButton seen={seen} seenCount={seenCount} onToggle={handleSeenToggle} onLongPress={handleSeenLongPress} />
                    </div>
                </div>

            </div>

            {/* maybe use this isLoggedIn for all buttons */}
            <div className="relative group">
                {!isLoggedIn && (
                     <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
                         Log in to rate series
                     </div>
                )}
                
                <div>
                    <RatingButton rating={rating ?? 0} onRate={handleRate} />
                </div>
            </div>
        </div>
    );
}