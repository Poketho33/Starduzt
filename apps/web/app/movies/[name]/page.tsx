'use client';

import { notFound } from 'next/navigation';
import { useParams, useRouter } from "next/navigation";
import { trpc } from "../../../trpc/client";
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Color from 'color';
import MovieTabs from '../../../components/MovieTabs';


type Genre = {
    id: number;
    name: string;
};

type Collection = {
    id: number;
    name: string;
};

type MovieColors = {
    vibrant: string;
    darkMuted: string;
    // darkVibrant: string | null;
    // lightVibrant: string | null;
    // muted: string | null;
    // lightMuted: string | null;
};

type MovieLogo = {
    file_path: string;
    width: number;
    height: number;
    aspect_ratio: number;
    iso_639_1: string | null;
};

export type MovieById = {
    id: number;
    title: string;
    backdrop_path: string | null;
    release_date?: string;
    runtime?: number;
    tagline?: string;
    popularity: number;
    genres: Genre[];
    colors: MovieColors;
    belongs_to_collection: Collection | null;

    overview?: string;
    poster_path: string | null;
    logos?: MovieLogo[];
};

type AnimState = "idle" | "enter" | "exit";

function formatRuntime(minutes?: number) {
    if (!minutes || minutes <= 0) return null;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m.toString().padStart(2, "0")}`;
}

export default function MoviePage() {
    const router = useRouter();
    const params = useParams();
    const nameParam = params.name;
    const name = Array.isArray(nameParam) ? nameParam[0] : nameParam;

    const parts = name?.split("-") ?? [];
    const id = parts[parts.length - 1];
    const idNumber = Number(id);

    const searchQuery = trpc.tmdb.searchMovieById.useQuery(
        { query: idNumber },
        { enabled: !!idNumber && !isNaN(idNumber) }
    );

    // Buttons
    const [favorite, setFavorite] = useState(false);
    const [favoriteAnimation, setFavoriteAnimation] = useState<AnimState>("idle");


    // Check if the slug matches the movie title and year
    useEffect(() => {
        if (!searchQuery.data) return;
        if (!name || isNaN(idNumber)) return;

        const movie: MovieById = searchQuery.data;
        const year = movie.release_date
            ? movie.release_date.split("-")[0]
            : "unknown";

        const correctSlug = `${movie.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")}-${year}-${movie.id}`;

        if (params.name !== correctSlug) {
            router.replace(`/${correctSlug}`);
        }
    }, [searchQuery.data, params.name, router, name, idNumber]);

    if (!name) return notFound();
    if (isNaN(idNumber)) return notFound();

    if (searchQuery.isLoading) return <p>Loading...</p>;
    if (searchQuery.error) return <p>Error: {searchQuery.error.message}</p>;
    if (!searchQuery.data) return <p>No movie found.</p>;

    const movie: MovieById = searchQuery.data;
    const year = movie.release_date
        ? movie.release_date.split("-")[0]
        : "unknown";
    const correctSlug = `${movie.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}-${year}-${movie.id}`;
    if (params.name !== correctSlug) return null;

    const releaseYear = movie.release_date
        ? new Date(movie.release_date).getFullYear()
        : null;
    const runtimeFormatted = formatRuntime(movie.runtime);

    return (
        <div className="relative">
            {movie.backdrop_path && (
                <div className="w-full max-h-[550px] absolute inset-0">
                    <Image
                        src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
                        alt={`${movie.title} backdrop`}
                        fill
                        style={{ objectFit: 'cover' }}
                        priority
                    />
                </div>
            )}

            <div
                className="relative h-[550px] p-8 pb-10 text-white flex flex-col justify-end"
                style={{
                    backgroundImage:
                        `linear-gradient(to right, var(--background) 20%, rgba(0,0,0,0) 60%)`,
                    // `linear-gradient(to right, ${movie.colors && movie.colors.darkVibrant} 20%, rgba(0,0,0,0) 80%)`,
                }}
            >
                <h1
                    className='font-bold text-6xl max-w-[420px] max-h-[200px] line-clamp-3 mb-4 pb-1 overflow-hidden'
                    style={{
                        textWrap: "pretty",
                    }}
                >
                    {movie.title}
                </h1>
                <div className="flex flex-row gap-2 items-center justify-start">
                    <p className="mr-3">
                        {releaseYear ? releaseYear : "N/A"}
                        {runtimeFormatted ? ` • ${runtimeFormatted}` : ""}
                    </p>
                    {movie.genres && movie.genres.map((genre: Genre) => (
                        <p
                            key={genre.id}
                            className="inline-block text-gray-100 p-[6px] rounded-lg text-[0.9rem] font-medium bg-opacity-0"
                            style={{ backgroundColor: movie.colors.vibrant }}
                        >
                            {genre.name}
                        </p>
                    ))}
                </div>
                <p className='font-semibold text-gray-400 mt-4'>{movie.tagline}</p>

                {/* Favorite button */}
                <div className="my-5 relative">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height={40 / 55 * 52} viewBox="-2 -2 60 58"
                        className={`
                            absolute top-0 left-0
                            
                            hover:scale-[1.1] transition-scale duration-300 cursor-pointer
                            ${favoriteAnimation === "enter" ? "animate-favoritePop" : ""}    
                        `}
                        // hover:rotate-[30deg] transition-rotate
                        onClick={() => {
                            setFavorite((prev) => !prev);
                            if (!favorite) setFavoriteAnimation("enter");
                        }}
                    >
                        <path 
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                            className={`stroke-[3px] ${favorite ? "fill-yellow-400 stroke-yellow-400 " : "stroke-white"}`}
                        />
                    </svg>


                    {/* Small Stars */}
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height={15 / 55 * 52} viewBox="-2 -2 60 58"
                        className={`
                            absolute -top-2 -left-4
                            ${favoriteAnimation === "enter" ? "animate-favoritePopStar_4" : "scale-0"}    
                        `}
                        fill="#FED7AA"
                    >
                        <path
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                        />
                    </svg>

                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height={10 / 55 * 52} viewBox="-2 -2 60 58"
                        className={`
                            absolute -bottom-14 left-0
                            ${favoriteAnimation === "enter" ? "animate-favoritePopStar_2" : "scale-0"}   
                        `}
                        fill="#FED7AA"
                    >
                        <path
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                        />
                    </svg>

                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height={10 / 55 * 52} viewBox="-2 -2 60 58"
                        className={`
                            absolute -top-3 left-7
                            ${favoriteAnimation === "enter" ? "animate-favoritePopStar_3" : "scale-0"}
                        `}
                        fill="#FED7AA"
                    >
                        <path
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                        />
                    </svg>

                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height={15 / 55 * 52} viewBox="-2 -2 60 58"
                        className={`
                            absolute -bottom-11 left-10
                            ${favoriteAnimation === "enter" ? "animate-favoritePopStar_1" : "scale-0"}
                        `}
                        fill="#FED7AA"
                    >
                        <path
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                        />
                    </svg>


                    {/* Custom movie svg */}
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="40"
                        height="40"
                        viewBox="0 0 24 24"
                        className={`
                            absolute top-0 left-0
                            
                            ${favoriteAnimation === "enter"
                                                        ? "animate-favoritePopMovieSVG"
                                                        : "scale-0"}
                        `}
                        onAnimationEnd={() => {
                            if (favoriteAnimation === "enter") {
                                setFavoriteAnimation("idle");
                            }
                        }}
>
                        <g stroke="none" strokeWidth="1" fill="none">
                            <g
                                transform="translate(24 0) scale(-1 1)"
                                className="fill-foreground"
                            >
                                <path
                                    d="M19.7286477,3.87458256 L19.7796475,4.03423199 L20.3309222,5.95675538 C20.4355805,6.32174238 20.2508505,6.70115383 19.9126449,6.84979651 L19.8167039,6.88442967 L9.08979429,9.9595254 L20.2488588,9.96046231 C20.6285546,9.96046231 20.9423498,10.2426162 20.9920122,10.6086918 L20.9988588,10.7104623 L20.9988588,19.2084746 C20.9988588,20.6710064 19.8571542,21.8668789 18.4163811,21.9534558 L18.2488588,21.9584746 L5.75,21.9584746 C4.28746816,21.9584746 3.09159572,20.81677 3.00501879,19.3759969 L3,19.2084746 L2.99979429,10.8165254 L2.47803395,8.99538983 C2.07490554,7.589514 2.84275532,6.12527119 4.20385145,5.64491723 L4.36350088,5.59391744 L16.3781751,2.14876505 C17.7840509,1.74563665 19.2482937,2.51348642 19.7286477,3.87458256 Z M6.27268011,6.60691826 L4.77695691,7.03580999 C4.15481999,7.21420488 3.7786565,7.83376496 3.89085867,8.45731315 L3.91988247,8.58194642 L4.26421826,9.78278802 L4.55930489,9.69792899 L6.27268011,6.60691826 Z M11.029003,5.24306462 L8.31151617,6.02229143 L6.59814094,9.11330216 L9.31562776,8.33407535 L11.029003,5.24306462 Z M15.7862871,3.87893535 L13.0688003,4.65816215 L11.3554251,7.74917288 L14.0719506,6.97022172 L15.7862871,3.87893535 Z M17.6334765,3.64537692 L16.1127092,6.38504361 L18.6812212,5.64877896 L18.3377549,4.44768802 C18.2305941,4.07397383 17.96425,3.78902913 17.6334765,3.64537692 Z">
                                </path>
                            </g>
                        </g>
                    </svg>
                </div>
            </div>

            <MovieTabs movie={movie} />
        </div>
    );
}
