"use client"

import MediaCard from "@/components/MediaCard";
import { MediaItem, MediaItemType } from "@/lib/types/media";
import { use } from "react";


type TrendingProps = {
    mediaType: MediaItemType;
    trendingPromise: Promise<{results: MediaItem[]}>;
}

export default function Trending({ mediaType, trendingPromise } : TrendingProps){
    const trendingMovies = use(trendingPromise);

    return (
        <div className="flex gap-4 max-w-[min(100%,1200px)] overflow-x-auto">
            {trendingMovies.results.map((m: MediaItem) => (
                <MediaCard mediaItemType={mediaType} mediaItem={m} key={m.tmdbId} />
            ))}
        </div>
    )
}