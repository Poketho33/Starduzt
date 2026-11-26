"use client";

import { trpc } from '@/trpc/client';
import React, { useState } from "react";
import Image from "next/image";
import useDebounce from './debounce';

import type { Movie, MovieByIdPartial } from '@/lib/types/movie';

type Props = {
  goBack: () => void;
  updateMovieId: (next: Movie) => void;
}

export default function SearchMovie({ updateMovieId, goBack } : Props) {
  const [movieName, setMovieName] = useState("");
  const [debouncedName, setDebouncedNameNow] = useDebounce(movieName.trim(), 500);

  const searchQuery = trpc.tmdb.searchMovieByName.useQuery(
      { query: debouncedName },
      { enabled: debouncedName.length > 0 }
  );

  const sortedResults = searchQuery.data?.results
    ? [...searchQuery.data.results].sort((a, b) => b.popularity - a.popularity)
    : [];

  return (
    <div className="flex flex-col gap-4 p-4 w-150 max-h-full absolute top-1/2 left-1/2 -translate-1/2 bg-background border-2 border-gray-600 rounded-lg">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold">Find movie</h2>

        <button type="button" aria-label="Close" 
            className="bg-secondary p-2 rounded-lg  transition-colors duration-150 hover:bg-secondary/75" 
            onClick={goBack}
        >
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M3 3l10 10M13 3L3 13" />
            </svg>
      </button>
      </div>
      
      <div className="w-full px-2">
        <div className="overflow-hidden">
          <input
            id="movie-search"
            value={movieName}
            onChange={(e) => setMovieName(e.target.value)}
            placeholder="Movie Name"
            className="p-2 ml-2 w-full bg-transparent border-none outline-none placeholder:text-white"
          />

          <div className="w-full h-[2px] -mt-1 ml-3 bg-white"></div>
        </div>
      </div>


      {/* sorted results */}
      <div className="max-h-9/10 overflow-auto">
        {searchQuery.isLoading && <p className="text-white">Loading...</p>}

        {searchQuery.error && (
          <p className="text-red-400">Error: {searchQuery.error.message}</p>
        )}

        {sortedResults.length > 0 && (
          <div className="overflow-y-auto custom-scrollbar flex flex-col gap-2 mt-4 ml-3">
            {sortedResults.map((movie: MovieByIdPartial) => {
              const year = movie.release_date
                ? movie.release_date.split("-")[0]
                : "unknown";

              return (
                <React.Fragment key={movie.id}>
                  <button onClick={() => { updateMovieId({ tmdbId: movie.id, title: movie.title, imgURL: movie.poster_path }); goBack(); }}>
                    <div className="group flex flex-row px-2 pb-3 rounded-lg items-center gap-4 cursor-pointer">
                      <div className="w-[75px] h-[112px] relative">
                        {movie.poster_path ? (
                          <Image
                            src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
                            alt={`${movie.title} poster`}
                            fill
                            unoptimized
                            sizes="75px"
                            className='rounded-md object-cover group-hover:shadow-[7px_7px_0px_-2px_rgba(256,256,256,1)] transition-shadow duration-300'
                          />
                        ) : (
                          <div className="rounded-md group-hover:shadow-[7px_7px_0px_-2px_rgba(256,256,256,1)] transition-shadow duration-300 w-full h-full flex items-center justify-center text-gray-400 text-xs select-none bg-gray-700">
                            No Image
                          </div>
                        )}
                      </div>
                      <div className='max-w-[340px] flex flex-col items-start'>
                        {movie.release_date && (
                          <p className="inline-block text-foreground bg-secondary p-1 rounded-md text-sm font-semibold">
                            {year}
                          </p>
                        )}
                        <h2 className="text-foreground text-lg font-semibold mt-2 line-clamp-1">
                          {movie.title}
                        </h2>
                        {movie.overview && (
                          <p className="text-foreground text-sm line-clamp-2 text-start">
                            {movie.overview}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>
    </div>

)}
