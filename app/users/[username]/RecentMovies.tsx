"use client"

import { ExtendedMediaCard } from "@/components/MediaCard";

import type { MediaItemType } from "@/lib/types/media";
import type { Movie } from "@/lib/types/movie";
import type { Series } from "@/lib/types/series";

type MovieTabsProps = {
    mediaType: MediaItemType;
    media: {
        favoritedAt: boolean;
        rating: number | null;
        seenCount: number;
        movie?: Movie;
        series?: Series;
    }[];
};

export default function RecentMovies({ mediaType, media }: MovieTabsProps) {

    return (
        <>
            {mediaType === "movie" &&
                <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
                    {media.slice(0, 5).map((item, index) => (
                        <div key={index}>
                            {item.movie &&
                                <ExtendedMediaCard 
                                    mediaItemType="movie"
                                    mediaItem={item.movie}
                                    favorited={item.favoritedAt}
                                    rating={item.rating ?? 0}
                                    seenCount={item.seenCount}
                                />

                            }
                        </div>
                    ))}
                </div>
            }
            {mediaType === "series" &&
                <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
                    {media.slice(0, 5).map((item, index) => (
                        <div key={index}>
                            {item.series &&
                                <ExtendedMediaCard 
                                    mediaItemType="series"
                                    mediaItem={item.series}
                                    favorited={item.favoritedAt}
                                    rating={item.rating ?? 0}
                                    seenCount={item.seenCount}
                                />

                            }
                        </div>
                    ))}
                </div>

            }
        </>
    );
}