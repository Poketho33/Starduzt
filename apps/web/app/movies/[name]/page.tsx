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

type MovieColors = {
    vibrant: string | null;
    darkVibrant: string | null;
    lightVibrant: string | null;
    muted: string | null;
    darkMuted: string | null;
    lightMuted: string | null;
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
    colors: MovieColors | null;

    overview?: string;
    poster_path: string | null;
    logos?: MovieLogo[];
};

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

    const mutedColor = Color(movie.colors?.vibrant || '#383838ff')
        .desaturate(0.6)
        .string();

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
                            style={{ backgroundColor: mutedColor }}
                        >
                            {genre.name}
                        </p>
                    ))}
                </div>
                <p className='font-semibold text-gray-400 mt-4'>{movie.tagline}</p>
                <div className="pt-5 ">
                    <svg xmlns="http://www.w3.org/2000/svg" width="35" height={35 / 55 * 52} viewBox="-2 -2 60 58"
                        className="hover:rotate-[30deg] transition-rotate duration-300 cursor-pointer"
                        onClick={() => setFavorite(true)}
                    >
                        <path 
                            d="M24.2065 2.07295C25.1046 -0.690981 29.0148 -0.690971 29.9129 2.07296L34.2441 15.4033C34.6458 16.6393 35.7976 17.4762 37.0973 17.4762L51.1136 17.4762C54.0198 17.4762 55.2281 21.1951 52.877 22.9033L41.5375 31.1418C40.4861 31.9058 40.0461 33.2599 40.4477 34.4959L44.779 47.8263C45.6771 50.5902 42.5136 52.8886 40.1625 51.1804L28.823 42.9418C27.7716 42.1778 26.3478 42.1778 25.2963 42.9418L13.9569 51.1804C11.6057 52.8886 8.44231 50.5902 9.34037 47.8263L13.6716 34.4959C14.0733 33.2599 13.6333 31.9058 12.5818 31.1418L1.24239 22.9033C-1.10875 21.1951 0.099585 17.4762 3.00575 17.4762L17.0221 17.4762C18.3217 17.4762 19.4736 16.6393 19.8752 15.4033L24.2065 2.07295Z"
                            className={`stroke-[3px] ${favorite ? "fill-yellow-400 stroke-yellow-400 " : "stroke-white"}`}
                        />
                    </svg>
                </div>
            </div>

            <MovieTabs accentColor={mutedColor} movie={movie} />
        </div>
    );
}
