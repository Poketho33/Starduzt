"use client";

import { trpc } from '@/trpc/client';
import React, { useState } from "react";
import Image from "next/image";
import useDebounce from './debounce';
import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';

import type { MovieByIdPartial } from '@/lib/types/movie';

export default function SearchMovie() {
  const [movieName, setMovieName] = useState("");
  const [debouncedName, setDebouncedNameNow] = useDebounce(movieName.trim(), 500)
  const [searching, setSearching] = useState(false);

  const searchQuery = trpc.tmdb.searchMovieByName.useQuery(
      { query: debouncedName },
      { enabled: debouncedName.length > 0 }
  );

  const sortedResults = searchQuery.data?.results
    ? [...searchQuery.data.results].sort((a, b) => b.popularity - a.popularity)
    : [];

  const handleBlur = () => {
    setTimeout(() => {
      setSearching(false);
    }, 200);
  };

  return (
    <div className="flex flex-col gap-2 py-4 absolute top-1/2 left-1/2 bg-background border-2 border-gray-600 rounded-lg">
      <div className="w-full px-2">
        <div className="overflow-hidden">
          <input
            id="movie-search"
            value={movieName}
            onFocus={() => {setSearching(true); }}
            onBlur={() => handleBlur()}
            onChange={(e) => setMovieName(e.target.value)}
            placeholder="Movie Name"
            className="p-2 ml-2 w-full bg-transparent border-none outline-none placeholder:text-white"
          />

          <div className="w-full h-[2px] -mt-1 ml-3 bg-white"></div>
        </div>
      </div>


      {/* sorted results */}
      {searching && 
        <div className="max-w-[550px] min-h-0">
          {searchQuery.isLoading && <p className="text-white">Loading...</p>}

          {searchQuery.error && (
            <p className="text-red-400">Error: {searchQuery.error.message}</p>
          )}

          {sortedResults.length > 0 && (
            <div className="max-h-[90vh] overflow-y-auto custom-scrollbar flex flex-col gap-2 mt-4 ml-3">
              <p className="text-white font-semibold text-xl">Movies</p>
              {sortedResults.map((movie: MovieByIdPartial) => {
                // Get slug "title-id" : "ratatouille-2062"
                const year = movie.release_date
                  ? movie.release_date.split("-")[0]
                  : "unknown";
                const slug = slugifyMovie(movie.title, movie.id);

                return (
                  <React.Fragment key={movie.id}>
                    <button onClick={() => { setDebouncedNameNow(""); setMovieName("") }}>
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
                        <div className='max-w-[340px]'>
                          {movie.release_date && (
                            <p className="inline-block text-foreground bg-background p-[6px] rounded-lg text-[0.8rem] font-semibold">
                              {year}
                            </p>
                          )}
                          <h2 className="text-foreground text-lg font-semibold mt-2 line-clamp-1">
                            {movie.title}
                          </h2>
                          {movie.overview && (
                            <p className="text-foreground max-w-[325px] text-sm line-clamp-2">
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
      }
    </div>

)}
