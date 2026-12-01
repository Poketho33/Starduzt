"use client";

import { trpc } from '@/trpc/client';
import { authClient } from "@/lib/auth/client";
import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import useDebounce from '../debounce';
import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';

import type { MovieByIdPartial } from '@/lib/types/movie';
import { HamburgerSVG, IconSVG, ProfileSVG, SettingsSVG, SignOutSVG } from '../commonSVG';
import Drawer from './Drawer';

export default function Header() {
  const {
    data: session,
    isPending,
  } = authClient.useSession();

  const [search, setSearch] = useState(false);
  const [movieName, setMovieName] = useState("");
  const [debouncedName, setDebouncedNameNow] = useDebounce(movieName.trim(), 500)
  const [searching, setSearching] = useState(false);

  // profile items
  const profileItemsPopoverRef = useRef<HTMLDivElement | null>(null);
  const [showProfileItems, setShowProfileItems] = useState(false);

  // drawer
  const [showDrawer, setShowDrawer] = useState(false);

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

  const hasSession = Boolean(session?.user?.name);

  const cols = search
    ? hasSession ? "grid-cols-[0px_60px_60px] md:grid-cols-[400px_60px_60px]" : "grid-cols-[0px_60px_100px] md:grid-cols-[400px_60px_100px]"
    : hasSession ? "grid-cols-[0px_60px_60px]" : "grid-cols-[0px_60px_100px]";

  const searchInput = search && (
    <div className="overflow-hidden">
      <input
        id="movie-search-header"
        value={movieName}
        autoFocus
        onFocus={() => {setSearching(true); setShowProfileItems(false);}}
        onBlur={() => handleBlur()}
        onChange={(e) => setMovieName(e.target.value)}
        placeholder="Movie Name"
        className="p-2 ml-2 w-full bg-transparent border-none outline-none placeholder:text-white"
      />

      <div className="w-full h-[2px] -mt-1 ml-3 bg-white"></div>
    </div>
  );

  const searchResults = searching && (
    <div className="md:max-w-[550px] min-h-0">
      {searchQuery.isLoading && <p className="text-white">Loading...</p>}

      {searchQuery.error && (
        <p className="text-red-400">Error: {searchQuery.error.message}</p>
      )}

      {sortedResults.length > 0 && (
        <div className="max-h-[40vh] md:max-h-[90vh] overflow-y-auto custom-scrollbar flex flex-col gap-2 mt-4 ml-3">
          <p className="text-white font-semibold text-xl">Movies</p>
          {sortedResults.map((movie: MovieByIdPartial) => {
            // Get slug "title-id" : "ratatouille-2062"
            const year = movie.release_date
              ? movie.release_date.split("-")[0]
              : "unknown";
            const slug = slugifyMovie(movie.title, movie.id);

            return (
              <React.Fragment key={movie.id}>
                <Link href={`/movies/${slug}`} onClick={() => { setSearch(false); setDebouncedNameNow(""); setMovieName("") }}>
                  <div className="group flex flex-row px-2 pb-3 rounded-lg items-center gap-4 cursor-pointer">
                    <div className="w-18 aspect-2/3 relative">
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
                        <p className="inline-block text-foreground bg-secondary md:bg-background p-1 md:p-[6px] rounded-lg text-[0.8rem] font-semibold">
                          {year}
                        </p>
                      )}
                      <h2 className="text-foreground text-base md:text-lg font-semibold mt-2 line-clamp-1">
                        {movie.title}
                      </h2>
                      {movie.overview && (
                        <p className="text-foreground max-w-[50vw] md:max-w-[325px] text-sm line-clamp-2">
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
  );

  return (
    <header className="w-full py-2 md:py-4 px-4 lg:px-8 sticky top-0 left-0 bg-background md:bg-transparent md:fixed z-40 pointer-events-none">
      <nav className="flex flex-col">
        <div className="flex w-full justify-between items-start">
          <div className="h-[60px] flex items-center justify-center gap-3 md:gap-4">
            <button className="size-8 stroke-2 stroke-gray-400 fill-none pointer-events-auto group" onClick={() => setShowDrawer(true)}>
              <HamburgerSVG />
            </button>

            <Link href="/"
              // className="mt-2 pointer-events-auto text-2xl font-extrabold text-transparent bg-linear-162 from-foreground from-25% to-secondary to-95% bg-clip-text"
              className="pointer-events-auto text-2xl  font-notable items-end -mt-1 hidden md:flex"
            >
              <span className='text-secondary'>Star</span>
              <div className="pointer-events-none size-6 fill-foreground">
                <IconSVG />
              </div>
              duzt
            </Link>
          </div>

          <div className="bg-transparent md:bg-secondary rounded-3xl shadow-[5px_5px_10px_rgba(0,0,0,0.15)] pointer-events-auto">
            {/* top items */}
            <div className={`grid-rows-[60px] transition-[grid-template-columns] duration-500 ease-in-out items-center justify-items-center
              grid ${cols}
            `}>
              <div className="w-full px-4">
                <div className="hidden md:flex flex-col">
                  {searchInput}
                </div>
              </div>

              <button
                onClick={() => { setSearch(prev => !prev); setDebouncedNameNow(""); setMovieName(""); }}
                className="flex items-center"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 30 30"
                  height="30"
                  width="30"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {search ? (
                    <>
                      <path d="M6 6L24 24" />
                      <path d="M6 24L24 6" />
                    </>
                  ) : (
                    <>
                      <circle cx="12" cy="12" r="8" />
                      <path d="M17.66 17.66L26 26" />
                    </>
                  )}
                </svg>
              </button>

              {isPending ?
                (
                  <div className="size-12 bg-gray-700 animate-pulse rounded-full"></div>
                ) :
                (session ? (
                  <>
                    <div className="flex items-center">
                      <button popoverTarget="headerProfileItemsPopover" type="button" className='[anchor-name:--anchor-header-profile]'>
                        {session.user?.image &&
                          <Image
                            src={session.user?.image}
                            width={48}
                            height={48}
                            alt="user profile icon"
                            className='rounded-full'
                            unoptimized
                          />
                        }
                      </button>
                    </div>
                  </>
                ) : (
                  <Link href="/login" className=" border border-foreground text-white px-3 py-2 rounded-xl hover:bg-tertiary transition-all duration-300">
                    Sign In
                  </Link>
                )
              )}
            </div>

            {/* sorted results */}
            <div className="hidden md:flex">
              {searchResults}
            </div>
          </div>
        </div>

        
        <div className="md:hidden w-full px-4 pb-2 pointer-events-auto">
          {searchInput}
        </div>

        {/* sorted results */}
        <div className="md:hidden pointer-events-auto">
          {searchResults}
        </div>


        {/* Profile items container */}
        {session?.user?.name &&
          <div className="min-w-50 py-2 p-1 rounded-xl bg-background border-2 border-gray-600 
            [position-anchor:--anchor-header-profile] [position-area:block-end_span-inline-end] [position-try-fallbacks:flip-block,flip-inline] inset-auto m-0 mt-0.5" 
            popover="auto" id="headerProfileItemsPopover" ref={profileItemsPopoverRef} onToggle={(e) => setShowProfileItems(e.newState === "open")}
          >
            {showProfileItems && (
              <div className="text-foreground flex flex-col items-start text-sm">
                <Link href={`/users/${encodeURIComponent(session.user.name)}`} 
                  onClick={() => profileItemsPopoverRef.current?.hidePopover()}
                  className='w-full px-2 py-1.5 flex flex-row justify-items-center items-center space-x-2 hover:bg-white/10 transition-colors duration-150 rounded-md' 
                >
                  <div className="size-4 stroke-foreground stroke-[1.2] fill-none">
                    <ProfileSVG />
                  </div>
                  <p>
                    Profile
                  </p>
                </Link>

                <Link href="/settings" 
                  onClick={() => profileItemsPopoverRef.current?.hidePopover()} 
                  className='w-full px-2 py-1.5 flex flex-row justify-items-center items-center space-x-2 hover:bg-white/10 transition-colors duration-150 rounded-md'
                >
                  <div className='size-4 fill-foreground'>
                    <SettingsSVG />
                  </div>
                
                  <p>Settings</p>
                </Link>

                <button onClick={() => {authClient.signOut(); profileItemsPopoverRef.current?.hidePopover();}} 
                  className='w-full px-2 py-1.5 flex flex-row justify-items-center items-center space-x-2 hover:bg-white/10 transition-colors duration-150 rounded-md'
                >
                  <div className='size-4 stroke-foreground fill-none stroke-[15]'>
                    <SignOutSVG />
                  </div>

                  <p>Sign out</p>
                </button>
              </div>
            )}
          </div>
        }
      </nav>

      {showDrawer &&
        <Drawer goBack={() => setShowDrawer(false)} />
      }
    </header>
  );
}
