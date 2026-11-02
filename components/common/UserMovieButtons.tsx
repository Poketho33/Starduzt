'use client';

import { trpc } from "@/trpc/client";
import { authClient } from "@/lib/auth/client";
import { useEffect, useState } from 'react';

import FavoriteButton from '@/components/movieButtons/favorite';
import WatchlistButton from "@/components/movieButtons/watchlist";
import SeenButton from "@/components/movieButtons/seen";
import RatingButton from "@/components/movieButtons/rating";

import type { MovieById } from '@/lib/types/movie';
import type { Rating } from "@/lib/types/movieButtons";

type HeaderProps = {
    movie: MovieById;
};

export default function UserMovieButtons({ movie } : HeaderProps) {
    const { data: session } = authClient.useSession();

    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    const utils = trpc.useUtils();

    // TRPC user states
    const TRPC_SET_STATUS_IN_PROFILE_MOVIE = trpc.user.setStatusInProfileMovie.useMutation({
        onSuccess: () => utils.user.getProfileMovie.invalidate({ tmdbId: movie.id }),
        onSettled: () => utils.user.getProfileMovie.invalidate({ tmdbId: movie.id }),
        onError: () => utils.user.getProfileMovie.invalidate({ tmdbId: movie.id }),
    });
    const TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE = trpc.user.removeStatusFromProfileMovie.useMutation({
        onSuccess: () => utils.user.getProfileMovie.invalidate({ tmdbId: movie.id }),
        onSettled: () => utils.user.getProfileMovie.invalidate({ tmdbId: movie.id }),
        onError: () => utils.user.getProfileMovie.invalidate({ tmdbId: movie.id }),
    });
    const { data: data_profile, isLoading: isLoading_profile } = trpc.user.getProfileMovie.useQuery(
        { tmdbId: movie.id },
        { enabled: !!session && !!movie.id }
    );

    const isLoggedIn = mounted && !!session;

    // Button states
    const [favorite, setFavorite] = useState(false);
    const [seen, setSeen] = useState(false);
    const [rewatchCounter, setRewatchCounter] = useState(0);
    const [watchlist, setWatchlist] = useState(false);
    const [rating, setRating] = useState<Rating>(null);

    // change colors globally
    useEffect(() => {
        document.documentElement.style.setProperty(
            "--secondary",
            movie.colors.vibrant
        );
        document.documentElement.style.setProperty(
            "--tertiary",
            movie.colors.darkMuted
        );
    }, [movie.colors]);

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
        setFavorite((prev) => !prev);
        if (!favorite) {
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({ tmdbId: movie.id, updateType: "favorited" });
        } else {
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({ tmdbId: movie.id, updateType: "favorited" });
        }
    }

    function handleWatchlistToggle() {
        setWatchlist((prev) => !prev);
        if (!watchlist) {
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({ tmdbId: movie.id, updateType: "watchlisted" });
        } else {
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({ tmdbId: movie.id, updateType: "watchlisted" });
        }
    }

    function handleSeenToggle() {
        if(rewatchCounter > 0){
            setRewatchCounter((c) => c - 1);
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({
                tmdbId: movie.id,
                updateType: "rewatched",
            });
            return;
        }

        setSeen((prev) => !prev);
        if (!seen) {
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({
                tmdbId: movie.id,
                updateType: "seen",
            });
        } else {
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({
                tmdbId: movie.id,
                updateType: "seen",
            });
        }
    }

    function handleSeenLongPress() {
        setRewatchCounter((c) => c + 1);
        TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({
            tmdbId: movie.id,
            updateType: "rewatched",
        });
    }

    function handleRate(next: Rating) {
        const prev = rating;
        setRating(next);

        if (next === null) {
            TRPC_REMOVE_STATUS_FROM_PROFILE_MOVIE.mutate({ tmdbId: movie.id, updateType: prev! });
        } else {
            TRPC_SET_STATUS_IN_PROFILE_MOVIE.mutate({ tmdbId: movie.id, updateType: next });
        }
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