'use client';

import { trpc } from "@/trpc/client";
import { authClient } from "@/lib/auth/client";
import { useEffect, useState } from 'react';
import { useIsMutating, useQueryClient } from '@tanstack/react-query';

import FavoriteButton from '@/components/movieButtons/favorite';
import WatchlistButton from "@/components/movieButtons/watchlist";
import SeenButton from "@/components/movieButtons/seen";
import RatingButton from "@/components/movieButtons/rating";

type HeaderProps = {
    movieId: number;
};

export default function UserMovieButtons({ movieId } : HeaderProps) {
    const { data: session, isPending: isSessionPending } = authClient.useSession();
    const isLoggedIn = !!session;

    const utils = trpc.useUtils();
    const queryClient = useQueryClient();
    const isMutating = useIsMutating();

    const mutationOptions = {
        // mutations with the same scope id run one after another, in click order
        scope: { id: `profile-movie-${movieId}` },
        onMutate: async () => {
            // stop in-flight refetches from landing with stale data
            await utils.user.getProfileMovie.cancel({ tmdbId: movieId });
        },
        onSettled: () => {
            // the current mutation still counts, so <= 1 means "I'm the last one"
            if (queryClient.isMutating() <= 1) {
                utils.user.getProfileMovie.invalidate({ tmdbId: movieId });
            }
        },
    };

    // TRPC user states
    const TRPC_SET_STATUS_IN_PROFILE_MOVIE =
        trpc.user.setStatusInProfileMovie.useMutation(mutationOptions);
    const TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE =
        trpc.user.removeStatusFromProfileMovie.useMutation(mutationOptions);

    const { data: data_profile, isLoading: isLoading_profile, isFetching } = trpc.user.getProfileMovie.useQuery(
        { tmdbId: movieId },
        { enabled: !!session && !!movieId }
    );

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
        if(!isLoggedIn) return;

        const nextFavorite = !favorite;
        setFavorite(nextFavorite);
        if (nextFavorite) {
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: "favorited" });
        } else {
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: "favorited" });
        }
    }

    function handleWatchlistToggle() {
        if(!isLoggedIn) return;

        const nextWatchlist = !watchlist;
        setWatchlist(nextWatchlist);
        if (nextWatchlist) {
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: "watchlisted" });
        } else {
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: "watchlisted" });
        }
    }

    function handleSeenToggle() {
        if(!isLoggedIn) return;

        const currentCount = Math.max(0, seenCount);

        if(currentCount > 1){
            setSeenCount(currentCount - 1);
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({
                tmdbId: movieId,
                updateType: "seen",
            });
        }else if(currentCount === 1){
            setSeenCount(0);
            setSeen(false);
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({
                tmdbId: movieId,
                updateType: "seen",
            });
        }else {
            setSeenCount(1);
            setSeen(true);
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({
                tmdbId: movieId,
                updateType: "seen",
            });
        }
    }

    function handleSeenLongPress() {
        if(!isLoggedIn) return;
        if(!seen) return;

        setSeenCount((c) => c + 1);
        TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({
            tmdbId: movieId,
            updateType: "seen",
        });
    }

    function handleRate(next: number) {
        if(!isLoggedIn) return;

        setRating(next);

        // currently no option to set rating to 0 or NULL, might add later
        TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: "rating", rating: next });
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
                            Log in to favorite movie
                        </div>
                    )}
                    <div className={`
                        ${isLoggedIn ? "" : "pointer-events-none"}
                    `}>
                        <FavoriteButton favorite={favorite} onToggle={handleFavoriteToggle} />
                    </div>
                </div>

                {/* Watchlist */}
                <div className="relative group">
                    {!isLoggedIn && (
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
                            Log in to watchlist movie
                        </div>
                    )}
                    <div className={`
                        ${isLoggedIn ? "" : "pointer-events-none"}
                    `}>
                        <WatchlistButton watchlist={watchlist} onToggle={handleWatchlistToggle} />
                    </div>
                </div>

                {/* Seen */}
                <div className="relative group">
                    {!isLoggedIn && (
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
                            Log in to set movie as watched
                        </div>
                    )}
                    <div className={`
                        ${isLoggedIn ? "" : "pointer-events-none"}
                    `}>
                        <SeenButton seen={seen} seenCount={seenCount} onToggle={handleSeenToggle} onLongPress={handleSeenLongPress} />
                    </div>
                </div>

            </div>

            {/* maybe use this isLoggedIn for all buttons */}
            <div className="relative group">
                {!isLoggedIn && (
                     <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
                         Log in to rate movie
                     </div>
                )}
                
                <div className={`
                    ${isLoggedIn ? "" : "pointer-events-none"}
                `}>
                    <RatingButton rating={rating ?? 0} onRate={handleRate} />
                </div>
            </div>
        </div>
    );
}