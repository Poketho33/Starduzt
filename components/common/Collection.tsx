'use client'

import { trpc } from "@/trpc/client";

import type { MovieById } from "@/lib/types/movie";
import MovieCard from "@/components/MovieCard";

type Part = {
    id: number;
    title: string;
    release_date: string;
    poster_path: string;
}

type MovieTabsProps = {
    movie: MovieById;
};

export default function Collection({ movie }: MovieTabsProps) {
    const collectionId = movie.belongs_to_collection?.id;

    const { data: collection } = trpc.tmdb.getMovieCollection.useQuery(
        { collectionId: collectionId! },
        { enabled: !!collectionId }
    );

    if (!collection?.parts) return null;
    
    return (
        <div className="px-16 py-10 flex flex-col items-center gap-y-8 w-full">
            <h2 className="font-notable text-4xl">{collection.name}</h2>
            <div className="w-full flex items-center justify-start gap-x-6 overflow-x-auto custom-scrollbar pb-3">
                {collection.parts.map((part: Part) => (
                    <MovieCard
                        key={part.id}
                        movie={{
                            tmdbId: part.id,
                            title: part.title,
                            imgURL: part.poster_path,
                        }}
                    />
                ))}
            </div>
        </div>
    );
}