
import { ExtendedMovieCard } from "@/components/MovieCard";
import { MediaItem, MediaItemType } from "@/lib/types/media";
import { Movie } from "@/lib/types/movie";

type MovieTabsProps = {
    mediaType: MediaItemType;
    media: {
        rating: number | null;
        seenCount: number;
        movie?: MediaItem;
        series?: MediaItem;
    }[];
};

export default function Favorite({ mediaType, media }: MovieTabsProps) {

    return (
        <>
            {mediaType === "movie" &&
                <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
                    {media.slice(0, 5).map((item, index) => (
                        <>
                            {item.movie &&
                                <ExtendedMovieCard 
                                    key={index}
                                    movie={item.movie}
                                    rating={item.rating ?? 0} 
                                    seenCount={item.seenCount}
                                />
                            }
                        </>
                    ))}
                </div>
            }
            {mediaType === "series" &&
                <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
                    {media.slice(0, 5).map((item, index) => (
                        <>
                            {item.series &&
                                <ExtendedMovieCard 
                                    key={index}
                                    movie={item.series}
                                    rating={item.rating ?? 0} 
                                    seenCount={item.seenCount}
                                />
                            }
                        </>
                    ))}
                </div>
            }
        </>
    );
}