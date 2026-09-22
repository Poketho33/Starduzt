"use client";

import { trpc } from '@/trpc/client';
import { authClient } from "@/lib/auth/client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

import { slugifyUsername } from '@/lib/user/slugifyUsername';
import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  overview?: string;
  popularity: number;
};


export default function Header() {
  const {
    data: session,
    isPending,
  } = authClient.useSession()

  const [search, setSearch] = useState(false);
  const [movieName, setMovieName] = useState("");
  const [debouncedName, setDebouncedName] = useState("");
  const [searching, setSearching] = useState(false);
  const [showProfileItems, setShowProfileItems] = useState(false);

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
    <header className="w-full py-4 px-8 fixed z-40 pointer-events-none">
      <nav className="flex justify-between items-start">
        <Link href="/" className="pointer-events-auto text-xl font-bold text-gray-800 hover:text-blue-600 transition-colors">
          Superblog
        </Link>
        <div className="bg-secondary px-2 rounded-3xl shadow-[5px_5px_10px_rgba(0,0,0,0.15)] transition-width duration-700 ease-in-out pointer-events-auto">
            {/* top items */}
            <div className="flex flex-row items-center space-x-4 h-[60px]">
              {search && (
                <div className="w-[450px] overflow-hidden">
                  <input
                    id="movie-search"
                    value={movieName}
                    onChange={(e) => setMovieName(e.target.value)}
                    placeholder="Movie Name"
                    className="p-2 ml-2 w-full bg-transparent border-none outline-none placeholder:text-white"
                  />

                  <div className="w-full h-[2px] -mt-1 ml-3 bg-white"></div>
                </div>
              )}

              <button
                onClick={() => { setSearch(prev => !prev); setDebouncedName(""); setMovieName("") }}
                className="flex items-center p-1"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  height="24"
                  width="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {search ? (
                    <>
                      <path d="M4 4L20 20" />
                      <path d="M4 20L20 4" />
                    </>
                  ) : (
                    <>
                      <path d="M14.9536 14.9458L21 21" />
                      <path d="M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" />
                    </>
                  )}
                </svg>
              </button>

              {isPending ?
                (
                  <div className="h-[45px] w-[45px] bg-background rounded-full"></div>
                ) :
                (session ? (
                  <>
                    <div className="flex items-center">
                      <button onClick={() => setShowProfileItems((prev) => !prev)}>
                        {session.user?.image &&
                          <Image
                            src={session.user?.image}
                            width={45}
                            height={45}
                            alt="user profile icon"
                            className='rounded-full'
                          />
                        }
                      </button>
                    </div>
                  </>
                ) : (
                  <Link href="/login" className="border border-foreground text-white px-4 py-2 rounded-xl hover:bg-tertiary transition-all duration-300">
                    Sign In
                  </Link>
                )
              )}
            </div>

          {/* sorted results */}
          <div className="max-w-[550px]">
            {searchQuery.isLoading && <p className="text-white">Loading...</p>}

            {searchQuery.error && (
              <p className="text-red-400">Error: {searchQuery.error.message}</p>
            )}

            {sortedResults.length > 0 && (
              <div className="max-h-[90vh] overflow-y-auto custom-scrollbar flex flex-col gap-2 mt-4 ml-3">
                <p className="text-white font-semibold text-xl">Movies</p>
                {sortedResults.map((movie: Movie) => {
                  // Get slug "title-id" : "ratatouille-2062"
                  const year = movie.release_date
                    ? movie.release_date.split("-")[0]
                    : "unknown";
                  const slug = slugifyMovie(movie.title, movie.id);

                  return (
                    <React.Fragment key={movie.id}>
                      <Link href={`/movies/${slug}`} onClick={() => { setSearch(false); setDebouncedName(""); setMovieName("") }}>
                        <div className="group flex flex-row px-2 pb-3 rounded-lg items-center gap-4 cursor-pointer">
                          <div className="w-[75px] h-[112px] relative">
                            {movie.poster_path ? (
                              <Image
                                src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                                alt={`${movie.title} poster`}
                                fill
                                priority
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
                      </Link>
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Profile items container */}
      {session?.user?.name && showProfileItems && (
        <div className="flex flex-col items-start pointer-events-auto text-sm space-y-1 bg-secondary w-[200px] self-end rounded-4xl">
            <Link href={`/user/${slugifyUsername(session.user.name)}`}>Profile</Link>
            <Link href="/settings">Settings</Link>
            <button onClick={() => authClient.signOut()}>Sign out</button>
        </div>
      )}
    </header>
  );
}
