'use client'

import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';
import { useRef, useState } from "react";
import Image from "next/image";
import useDebounce from '@/components/debounce';
import { usernameSchema } from '@/lib/validation/username';
import Link from 'next/link';
import { searchType, zodSearchType } from '@/lib/types/searchType';
import { slugifyMedia } from '@/lib/tmdb/slugifyMedia';

import type { MovieByIdPartial } from '@/lib/types/movie';
import type { SeriesByIdPartial } from '@/lib/types/series';



type ResultItem = {
    key: string;
    href: string;
    title: string;
    subtitle?: string | null;
    image: string | null;
    type: searchType;
};

const placeholderMap: Record<searchType, string> = {
    movie: "Movie name",
    user: "Username",
    series: "Series name",
};

// maybe add type "all" later, so that people can quickly find something (tmdb has all endpoint as well)
export default function ClientSide(){
    const trpc = useTRPC();

    // search type selection
    const [showSearchTypePopover, setShowSearchTypePopover] = useState(false);
    const searchTypePopoverRef = useRef<HTMLDivElement | null>(null);
    const [searchType, setSearchType] = useState<searchType>("movie");

    // input
    const [input, setInput] = useState("");
    const [debouncedInput, setDebouncedInputNow] = useDebounce(input.trim(), 500);
    const isDebouncing = input.trim() !== debouncedInput;

    const containerRef = useRef<HTMLDivElement | null>(null);
    const [showResults, setShowResults] = useState(false);

    const userEnabled = searchType === "user" && usernameSchema.safeParse(debouncedInput).success;
    const movieEnabled = searchType === "movie" && debouncedInput.length > 0;
    const seriesEnabled = searchType === "series" && debouncedInput.length > 0;

    const localError = (() => {
        if (searchType !== "user" || input === "") return "";
        const parsed = usernameSchema.safeParse(input);
        return parsed.success ? "" : parsed.error.issues[0].message;
    })();

    // queries
    const userQuery = useQuery(trpc.user.searchUserByName.queryOptions(
        { username: debouncedInput },
        { enabled: userEnabled, retry: false }
    ));

    const movieQuery = useQuery(trpc.tmdb.searchMovieByName.queryOptions(
        { query: debouncedInput },
        { enabled: movieEnabled, retry: false }
    ));

    const seriesQuery = useQuery(trpc.tmdb.searchSeriesByName.queryOptions(
        { query: debouncedInput },
        { enabled: seriesEnabled, retry: false }
    ));

    // normalize to reusable type
    const userItems: ResultItem[] = userEnabled
        ? (userQuery.data ?? []).map((u) => ({
              key: `user-${u.username}`,
              href: `/users/${encodeURIComponent(u.username)}`,
              title: u.username,
              subtitle: u.bio,
              image: u.image ?? null,
              type: "user",
          }))
        : [];
 
    const movieItems: ResultItem[] = movieEnabled
        ? [...(movieQuery.data?.results ?? [])]
              .sort((a: MovieByIdPartial, b: MovieByIdPartial) => b.popularity - a.popularity)
              .map((m: MovieByIdPartial) => ({
                  key: `movie-${m.id}`,
                  href: `/movies/${slugifyMedia(m.title, m.id)}`,
                  title: m.title,
                  subtitle: m.release_date?.split("-")[0],
                  image: m.poster_path ? `https://image.tmdb.org/t/p/w92${m.poster_path}` : null,
                  type: "movie",
              }))
        : [];

    const seriesItems: ResultItem[] = seriesEnabled
        ? [...(seriesQuery.data?.results ?? [])]
              .sort((a: SeriesByIdPartial, b: SeriesByIdPartial) => b.popularity - a.popularity)
              .map((m: SeriesByIdPartial) => ({
                  key: `movie-${m.id}`,
                  href: `/series/${slugifyMedia(m.name, m.id)}`,
                  title: m.name,
                  subtitle: m.first_air_date?.split("-")[0],
                  image: m.poster_path ? `https://image.tmdb.org/t/p/w92${m.poster_path}` : null,
                  type: "movie",
              }))
        : [];
 
    const results = [...userItems, ...movieItems, ...seriesItems];


    const isLoading = (userEnabled && userQuery.isLoading) || (movieEnabled && movieQuery.isLoading) || (seriesEnabled && seriesQuery.isLoading);
    const errorMessage =
        (userEnabled && userQuery.error?.message) || (movieEnabled && movieQuery.error?.message) || (seriesEnabled && seriesQuery.error?.message) || "";
    const settled = !isDebouncing && !isLoading && !errorMessage && (userEnabled || movieEnabled || seriesEnabled);
 
    // fix htis
    const placeholder = placeholderMap[searchType];


    return (
        <div className="flex flex-col items-center gap-2">
            <p className="font-notable text-base md:text-xl lg:text-2xl text-center">Find what you're looking for</p>
            <div className="relative flex gap-2 w-full max-w-3xl" ref={containerRef}>
                <button popoverTarget="searchTypeItemsPopover" type="button" 
                    className="p-2 bg-secondary rounded-md font-bold hover:bg-secondary/70 transition-colors duration-150 [anchor-name:--anchor-search-type]"
                >
                    {searchType}
                </button> 

                <input 
                    id="homepage-search"
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={placeholder}
                    className='w-full bg-foreground text-background rounded-md px-1' 
                    
                    onFocus={() => setShowResults(true)}
                    onBlur={(e) => {
                        if (!containerRef.current?.contains(e.relatedTarget as Node | null)) setShowResults(false);
                    }}
                    onKeyDown={(e) => { if (e.key === "Escape") setShowResults(false); }}
                />

                {showResults &&
                    <div onMouseDown={(e) => e.preventDefault()} className="absolute inset-x-0 min-h-10 top-full z-20 mt-2 max-h-72 overflow-y-auto rounded-md border border-gray-600 bg-background p-1 shadow-xl">
                        {localError &&
                            <p className="text-sm text-red-400">{localError}</p>
                        }
                        {isLoading &&
                            <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-600 border-t-transparent"></div>
                        }
                        {errorMessage && 
                            <p className="text-sm text-red-400">{errorMessage}</p>
                        }

                        {settled && results.length === 0 && (
                            <p className="text-sm text-gray-400">
                                {searchType === "movie" ? "Could not find movie" : searchType === "user" ? "Could not find user" : "No results"}
                            </p>
                        )}

                        {!isDebouncing && results.length > 0 && (
                            <ul className="">
                                {results.map((item) => (
                                    <li key={item.key}>
                                        <Link 
                                            href={item.href}
                                            onClick={() => {setInput(""); setDebouncedInputNow("");}}
                                            className="flex items-center gap-4 rounded-md px-2 py-1.5 hover:bg-white/10"
                                        >
                                            <div className={`relative overflow-hidden
                                                ${item.type === "user" && "min-w-15 w-15 aspect-square rounded-full"}    
                                                ${item.type === "movie" && "min-w-15 w-15 aspect-2/3 rounded-md"}    
                                            `}>
                                                {item.image ? 
                                                    <Image 
                                                        src={item.image}
                                                        alt=""
                                                        fill
                                                        className='object-cover'
                                                        unoptimized
                                                    />
                                                :
                                                    <div className="size-full flex items-center justify-center text-xs p-2 text-center text-gray-400 bg-gray-900">No Image</div>
                                                }
                                            </div>
                                            <div className="">
                                                <p className="text-sm md:text-base font-semibold">{item.title}</p>
                                                <p className="text-xs md:text-sm line-clamp-1">{item.subtitle}</p>
                                            </div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                }
            </div>

            <div className="flex flex-col items-center gap-2">
                <p className="text-gray-400 pt-2 text-sm md:text-base">Or go directly to</p>
                <div className="flex flex-row justify-center gap-2 md:gap-4 flex-wrap">
                    <button className="p-2 bg-gray-600 rounded-xl text-sm md:text-base font-semibold md:font-bold">Movies</button>
                    <button className="p-2 bg-gray-600 rounded-xl text-sm md:text-base font-semibold md:font-bold">Shows</button>
                    <button className="p-2 bg-gray-600 rounded-xl text-sm md:text-base font-semibold md:font-bold">People</button>
                    <button className="p-2 bg-gray-600 rounded-xl text-sm md:text-base font-semibold md:font-bold">Community</button>
                    <button className="p-2 bg-gray-600 rounded-xl text-sm md:text-base font-semibold md:font-bold">Lists</button>
                </div>
            </div>

            {/* Search type items popover */}
            <div className="min-w-25 py-2 p-1 rounded-xl bg-background border-2 border-gray-600 pointer-events-auto
                [position-anchor:--anchor-search-type] [position-area:block-start_span-inline-start] [position-try-fallbacks:flip-block,flip-inline] inset-auto m-0 mt-0.5" 
                popover="auto" id="searchTypeItemsPopover" ref={searchTypePopoverRef} onToggle={(e) => setShowSearchTypePopover(e.newState === "open")}
            >
            {showSearchTypePopover && (
                <div className="text-foreground flex flex-col items-start text-sm">
                    {zodSearchType.map((t) => 
                        <button key={t} className="w-full text-start rounded-md p-2 hover:bg-gray-800" 
                            onClick={() => {setSearchType(t); searchTypePopoverRef.current?.hidePopover();}}
                        >
                            {t}
                        </button>
                    )}
                </div>
            )}
            </div>
        </div>
    )
} 