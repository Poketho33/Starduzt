'use client';

import { trpc } from "@/trpc/client";
import { authClient } from "@/lib/auth/client";
import { useEffect, useState } from 'react';

import FavoriteButton from '@/components/movieButtons/favorite';
import WatchlistButton from "@/components/movieButtons/watchlist";
import SeenButton from "@/components/movieButtons/seen";
import RatingButton from "@/components/movieButtons/rating";

import type { Rating } from "@/lib/types/movieButtons";

type HeaderProps = {
    movieId: number;
};

export default function UserMovieButtons({ movieId } : HeaderProps) {
    const { data: session, isPending: isSessionPending } = authClient.useSession();

    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    const utils = trpc.useUtils();

    // TRPC user states
    const TRPC_SET_STATUS_IN_PROFILE_MOVIE = trpc.user.setStatusInProfileMovie.useMutation({
        onSuccess: () => utils.user.getProfileMovie.invalidate({ tmdbId: movieId }),
        onError: () => utils.user.getProfileMovie.invalidate({ tmdbId: movieId }),
    });
    const TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE = trpc.user.removeStatusFromProfileMovie.useMutation({
        onSuccess: () => utils.user.getProfileMovie.invalidate({ tmdbId: movieId }),
        onError: () => utils.user.getProfileMovie.invalidate({ tmdbId: movieId }),
    });
    const { data: data_profile, isLoading: isLoading_profile } = trpc.user.getProfileMovie.useQuery(
        { tmdbId: movieId },
        { enabled: !!session && !!movieId }
    );

    const isLoggedIn = mounted && !!session;

    // Button states
    const [favorite, setFavorite] = useState(false);
    const [seen, setSeen] = useState(false);
    const [rewatchCounter, setRewatchCounter] = useState(0);
    const [watchlist, setWatchlist] = useState(false);
    const [rating, setRating] = useState<Rating>(null);

    useEffect(() => {
        if (!isLoading_profile && data_profile) {
            setFavorite(data_profile.isFavorited);
            setWatchlist(data_profile.isWatchlisted);
            setSeen(data_profile.isSeen);
            setRewatchCounter(data_profile.rewatchCount ?? 0);
            setRating(data_profile.rating ?? null);
        }
    }, [isLoading_profile, data_profile]);


    // Button Toggles
    function handleFavoriteToggle() {
        const nextFavorite = !favorite;
        setFavorite(nextFavorite);
        if (nextFavorite) {
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: "favorited" });
        } else {
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: "favorited" });
        }
    }

    function handleWatchlistToggle() {
        const nextWatchlist = !watchlist;
        setWatchlist(nextWatchlist);
        if (nextWatchlist) {
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: "watchlisted" });
        } else {
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: "watchlisted" });
        }
    }

    function handleSeenToggle() {
        const nextRewatchCounter = rewatchCounter - 1;
        if(nextRewatchCounter >= 0){
            setRewatchCounter(nextRewatchCounter);
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({
                tmdbId: movieId,
                updateType: "rewatched",
            });
            return;
        }

        const nextSeen = !seen;
        setSeen(nextSeen);
        if (nextSeen) {
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({
                tmdbId: movieId,
                updateType: "seen",
            });
        } else {
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({
                tmdbId: movieId,
                updateType: "seen",
            });
        }
    }

    function handleSeenLongPress() {
        setRewatchCounter((c) => c + 1);
        TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({
            tmdbId: movieId,
            updateType: "rewatched",
        });
    }

    function handleRate(next: Rating) {
        const prev = rating;
        setRating(next);

        if (next === null) {
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: prev! });
        } else {
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({ tmdbId: movieId, updateType: next });
        }
    }

    const isWaitingForInitialData =
        !mounted ||
        isSessionPending ||
        (!!session && isLoading_profile && !data_profile);
    
    if (isWaitingForInitialData) {
        return (
            <div
                aria-hidden="true"
                className="my-5 relative flex gap-x-4"
            >
                <div className="w-[45px] h-[45px] bg-gray-700 rounded-md animate-pulse" />
                <div className="w-[45px] h-[45px] bg-gray-700 rounded-md animate-pulse" />
                <div className="w-[45px] h-[45px] bg-gray-700 rounded-md animate-pulse" />
                <div className="w-[45px] h-[45px] bg-gray-700 rounded-md animate-pulse" />
            </div>
        );
    }

    return (
        <div className="my-5 relative flex flex-row items-center gap-x-4">
            <FavoriteButton isLoggedIn={isLoggedIn} favorite={favorite} onToggle={handleFavoriteToggle} />
            <WatchlistButton isLoggedIn={isLoggedIn} watchlist={watchlist} onToggle={handleWatchlistToggle} />
            <SeenButton isLoggedIn={isLoggedIn} seen={seen} rewatchCount={rewatchCounter} onToggle={handleSeenToggle} onLongPress={handleSeenLongPress} />
            <RatingButton isLoggedIn={isLoggedIn} rating={rating} onRate={handleRate} />
        </div>
    );
}