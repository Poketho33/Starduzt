"use client";

import MediaCard from "@/components/MediaCard";
import { useSuspenseQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';

import type { MediaItem, MediaItemType } from "@/lib/types/media";

type TrendingProps = {
  mediaType: MediaItemType;
};

function TrendingMovies() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.tmdb.getTrending.queryOptions());
  return <TrendingRow mediaType="movie" items={data.results} />;
}

function TrendingSeries() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.tmdb.getTrendingSeries.queryOptions());
  return <TrendingRow mediaType="series" items={data.results} />;
}

function TrendingRow({
  mediaType,
  items,
}: {
  mediaType: MediaItemType;
  items: MediaItem[];
}) {
  return (
    <div className="flex gap-4 max-w-[min(100%,1200px)] overflow-x-auto">
      {items.map((m) => (
        <MediaCard mediaItemType={mediaType} mediaItem={m} key={m.tmdbId} />
      ))}
    </div>
  );
}

export default function Trending({ mediaType }: TrendingProps) {
  if (mediaType === "movie") return <TrendingMovies />;
  if (mediaType === "series") return <TrendingSeries />;
  return null;
}