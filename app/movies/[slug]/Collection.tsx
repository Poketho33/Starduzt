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
            { collectionId },
            { enabled: true }
        )
        : null;

    const collection: MovieCollection = searchQuery?.data;

    if (!collection) return null;
    
    return (
        <div className="p-8 flex justify-between">
            <h2 className="font-bold text-[2rem] max-w-[300px]">{movie.belongs_to_collection ? `Part of the ${movie.belongs_to_collection.name}` : ""}</h2>
            <div className="flex items-center justify-start gap-x-6 max-w-[850px] overflow-x-auto custom-scrollbar pb-3">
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