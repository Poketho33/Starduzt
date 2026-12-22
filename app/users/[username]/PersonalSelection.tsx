"use client"

import MediaCard from "@/components/MediaCard";

import type { MediaItemType } from "@/lib/types/media";
import type { Movie } from "@/lib/types/movie";
import type { Series } from "@/lib/types/series";

type MovieTabsProps = {
  mediaItemType: MediaItemType;
  media: {
    order: number;
    movie?: Movie;
    series?: Series;
  }[];
};

export default function PersonalSelection({ mediaItemType, media }: MovieTabsProps) {
  let byOrder = null;
  if(mediaItemType === "movie") {
    byOrder = new Map(media.map((item) => [item.order, item.movie]));
  } else if(mediaItemType === "series") { 
    byOrder = new Map(media.map((item) => [item.order, item.series]));
  }else{
    return null;
  }

  const slots = Array.from({ length: 5 }, (_, index) => {
    const order = index;
    return {
      order,
      mediaItem: byOrder.get(order) ?? null,
    };
  });

  return (
    <div className="max-w-[90vw] overflow-auto flex flex-row gap-3 md:gap-4">
      {slots.map((slot) => (
        slot.mediaItem ?
          <MediaCard
            key={slot.order}
            mediaItemType={mediaItemType}
            mediaItem={slot.mediaItem}
          />
        :
          // empty spots for empty movies in order, might remove later, not sure whether i like it, but it gives more options to users
          <div key={slot.order} className="w-25 md:w-30 lg:w-40 2xl:w-45 aspect-2/3">
            
          </div>
      ))}
    </div>
  );
}