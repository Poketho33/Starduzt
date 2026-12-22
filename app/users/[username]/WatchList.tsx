"use client"

import MediaCard from "@/components/MediaCard";

import type { MediaItemType } from "@/lib/types/media";
import type { Movie } from "@/lib/types/movie";
import type { Series } from "@/lib/types/series";

type MovieTabsProps = {
    mediaType: MediaItemType;
    media: {
        series?: Series;
        movie?: Movie;
    }[];
};

export default function WatchList({ mediaType, media }: MovieTabsProps) {

    return (
        <>
            {mediaType === "movie" &&
                <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
                    {media.slice(0, 5).map((item, index) => (
                        <div key={index}>
                            {item.movie && 
                                <MediaCard 
                                    mediaItemType="movie"
                                    mediaItem={item.movie} 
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
                                <MediaCard 
                                    mediaItemType="series"
                                    mediaItem={item.series} 
                                />
                            }
                        </div>
                    ))}
                </div>
            }
        </>
    );
}