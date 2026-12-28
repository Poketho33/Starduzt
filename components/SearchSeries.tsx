"use client";

import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { useState } from "react";
import Image from "next/image";
import useDebounce from './debounce';

import type { Movie, MovieByIdPartial } from '@/lib/types/movie';

import { CrossSVG } from './commonSVG';
import { SeriesByIdPartial } from '@/lib/types/series';

type Props = {
  goBack: () => void;
  updateMovieId: (next: Movie) => void;
}

export default function SearchSeries({ updateMovieId, goBack } : Props) {
  const trpc = useTRPC();

  const [movieName, setMovieName] = useState("");
  const [debouncedName, setDebouncedNameNow] = useDebounce(movieName.trim(), 500);

  const searchQuery = useQuery(trpc.tmdb.searchSeriesByName.queryOptions(
    { query: debouncedName },
    { enabled: debouncedName.length > 0 }
  ));

  const sortedResults = searchQuery.data?.results
    ? [...searchQuery.data.results].sort((a, b) => b.popularity - a.popularity)
    : [];

  return (
    <div className="flex flex-col text-foreground gap-4 p-4 size-full bg-background border-2 border-gray-600 rounded-xl shadow-md">
      <div className="flex justify-between items-center pb-4">
        <h2 className="text-base md:text-lg font-bold">Find series</h2>

        <button type="button" aria-label="Close" 
            className="size-7 md:size-9 stroke-foreground stroke-2 shadow-md fill-none bg-secondary p-2 rounded-lg absolute top-0 right-0 m-4 transition-colors duration-150 hover:bg-secondary/70" 
            onClick={goBack}
        >
            <CrossSVG />
        </button>
      </div>
      
      <div className="w-full px-2">
        <div className="overflow-hidden">
          <input
            id="movie-search"
            value={movieName}
            onChange={(e) => setMovieName(e.target.value)}
            placeholder="Series Name"
            className="p-2 w-full bg-transparent border-none text-sm md:text-base outline-none placeholder:text-white"
          />

          <div className="w-full h-[2px] bg-white"></div>
        </div>
      </div>


      {/* sorted results */}
      <div className="overflow-auto">
        {searchQuery.isLoading && <p className="text-white">Loading...</p>}

        {searchQuery.error && (
          <p className="text-red-400">Error: {searchQuery.error.message}</p>
        )}

        {sortedResults.length > 0 && (
          <div className="overflow-y-auto custom-scrollbar flex flex-col gap-2 mt-4">
            {sortedResults.map((movie: SeriesByIdPartial) => {
              const year = movie.first_air_date
                ? movie.first_air_date.split("-")[0]
                : "unknown";

              return (
                <button key={movie.id} onClick={() => { updateMovieId({ tmdbId: movie.id, title: movie.name, imgURL: movie.poster_path }); goBack(); }}>
                  <div className="group flex flex-row px-2 pb-3 rounded-lg items-center gap-4 cursor-pointer">
                    <div className="min-w-15 md:min-w-20 aspect-2/3 relative">
                      {movie.poster_path ? (
                        <Image
                          src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
                          alt={`${movie.name} poster`}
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
                    <div className='flex flex-col items-start'>
                      {movie.first_air_date && (
                        <p className="inline-block text-foreground bg-secondary p-1 rounded-md text-xs sm:text-sm font-semibold">
                          {year}
                        </p>
                      )}
                      <h2 className="text-foreground text-base md:text-lg font-semibold mt-2 line-clamp-1">
                        {movie.name}
                      </h2>
                      {movie.overview && (
                        <p className="pr-6 text-foreground text-xs md:text-sm line-clamp-2 text-start">
                          {movie.overview}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>

)}
