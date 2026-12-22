
import { ExtendedMediaCard } from "@/components/MediaCard";
import { MediaItem, MediaItemType } from "@/lib/types/media";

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
                        <div key={index}>
                            {item.movie &&
                                <ExtendedMediaCard 
                                    mediaItemType="movie"
                                    mediaItem={item.movie}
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