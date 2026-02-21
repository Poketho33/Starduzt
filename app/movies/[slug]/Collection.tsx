import { trpc } from "@/trpc/client";

import type { MovieById } from "./page";
import MovieCard from "@/components/MovieCard";


type Part = {
    id: number;
    title: string;
    release_date: string;
    poster_path: string;
}

type MovieCollection = {
    id: number;
    name: string;
    overview: string;
    parts: Part[];
}

type MovieTabsProps = {
    movie: MovieById;
};

export default function Collection({ movie }: MovieTabsProps) {
    const collectionId = movie.belongs_to_collection?.id;

    const searchQuery = collectionId
        ? trpc.tmdb.getMovieCollection.useQuery(
            { collectionId }
        )
        : null;

    const collection: MovieCollection = searchQuery?.data;

    if (!collection?.parts) return null;
    
    return (
        <div className="p-8 flex flex-col items-center gap-y-8 w-full">
            <h2 className="font-bold text-4xl">{movie.belongs_to_collection ? `${movie.belongs_to_collection.name}` : ""}</h2>
            <div className="w-full flex items-center justify-end gap-x-6 overflow-x-auto custom-scrollbar pb-3">
                {collection.parts.map(part => (
                    <MovieCard
                        key={part.id}
                        title={part.title}
                        poster_path={part.poster_path}
                    />
                ))}
            </div>
        </div>
    );
}