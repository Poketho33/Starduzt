"use client"

import MovieCard from "@/components/MediaCard";
import type { Movie } from "@/lib/types/movie";
import { use } from "react";


type TrendingProps = {
    trendingPromise: Promise<{results: Movie[]}>;
}

export default function Trending({ trendingPromise } : TrendingProps){
    const trendingMovies = use(trendingPromise);

    return (
        <div className="flex gap-4 max-w-[min(100%,1200px)] overflow-x-auto">
            {trendingMovies.results.map((m: Movie) => (
                <MovieCard mediaItemType="movie" mediaItem={m} key={m.tmdbId} />
            ))}
        </div>
    )
}