'use client'

import { trpc } from "@/trpc/client";

import type { Movie } from "@/lib/types/movie";
import type { Rating } from "@/lib/types/movieButtons";

import MovieCard from '@/components/MovieCard';
import { useMemo } from "react";

type Props = {
    username: string;
}


export default function clientSide({ username }: Props) {

    const { data, error } = trpc.user.getUserProfileWatchlist.useQuery({ username });

    const movies = useMemo(() => {
        const lists = data?.userProfileMovies.profileMovies;
        if (!lists) return [];

        return [...lists.watchlist];
    }, [data]);
    
    if (!data) return null;

    return (
        <div className='flex flex-col space-y-8 items-center xl:items-start pt-4 xl:pt-20'>
            <div className="bg-gray-500 w-full h-[2px] min-w-[750px]"></div>
            <div className="flex flex-wrap gap-4">
                {movies.map((item) => 
                    <div key={item.movie.tmdbId}>
                        <MovieCard movie={item.movie} />
                    </div>
                )}
            </div>
        </div>
    )
}