'use client';

import { trpc } from '../trpc/client';
import { useState, useEffect } from "react";
import React from "react";
import Link from "next/link";
import Image from 'next/image';

type Movie = {
    id: number;
    title: string;
    poster_path: string | null;
    release_date?: string;
    overview?: string;
    popularity: number;
};

export default function SearchMovie({ onClose }: { onClose: () => void }) {
    const [movieName, setMovieName] = useState("");
    const [debouncedName, setDebouncedName] = useState("");
    // const [searching, setSearching] = useState(false);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedName(movieName.trim());
        }, 500);
        return () => clearTimeout(handler);
    }, [movieName]);

    const searchQuery = trpc.tmdb.searchMovieByName.useQuery(
        { query: debouncedName },
        { enabled: debouncedName.length > 0 }
    );

    const sortedResults = searchQuery.data?.results
        ? [...searchQuery.data.results].sort((a, b) => b.popularity - a.popularity)
        : [];

    return (
        <div className="flex items-start flex-col">
            <div className="absolute left-6 bottom-3">
                <input
                    id="movie-search"
                    value={movieName}
                    onChange={(e) => setMovieName(e.target.value)}
                    placeholder="Movie Name"
                    className="p-2 ml-2 w-[300px] bg-transparent border-none outline-none placeholder:text-white"
                />

                <div className="w-[300px] h-[2px] -mt-1 ml-2 bg-white"></div>
            </div>

            {searchQuery.isLoading && <p className="text-white">Loading...</p>}
            {searchQuery.error && (
                <p className="text-red-400">Error: {searchQuery.error.message}</p>
            )}

            {sortedResults.length > 0 && (
                <div className="flex flex-col gap-2 w-full max-w-4xl mt-2">
                    <p className="text-white font-semibold text-xl mb-1">Movies</p>
                    {sortedResults.map((movie: Movie, index) => {
                        // Create slug "title-year-id" : "ratatouille-2007-2062"
                        const year = movie.release_date
                            ? movie.release_date.split("-")[0]
                            : "unknown";
                        const slug = `${movie.title
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")}-${year}-${movie.id}`;

                        return (
                            <React.Fragment key={movie.id}>
                                <Link href={`/movies/${slug}`} onClick={onClose}>
                                    <div className="flex flex-row p-2 rounded-lg shadow items-center gap-4 hover:bg-gray-700 cursor-pointer transition-colors">
                                        <div className="rounded w-[75px] h-[112px] relative overflow-hidden min-w-[75px] bg-gray-900">
                                            {movie.poster_path ? (
                                                <Image
                                                    src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                                                    alt={`${movie.title} poster`}
                                                    fill
                                                    style={{ objectFit: 'cover' }}
                                                    priority
                                                    sizes="75px"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs select-none">
                                                    No Image
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            {movie.release_date && (
                                                <p className="inline-block text-gray-400 bg-gray-800 p-[6px] rounded-lg text-[0.8rem] font-semibold">
                                                    {year}
                                                </p>
                                            )}
                                            <h2 className="text-white text-lg font-semibold mt-2">
                                                {movie.title}
                                            </h2>
                                            {movie.overview && (
                                                <p className="text-gray-400 text-sm line-clamp-2">
                                                    {movie.overview}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                                {index < sortedResults.length - 1 && (
                                    <div className="bg-gray-700 text-sm h-[2px] w-full rounded"></div>
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            )}
        </div>
    );
}