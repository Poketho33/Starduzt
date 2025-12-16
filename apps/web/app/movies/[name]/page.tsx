'use client';

import { notFound } from 'next/navigation';
import { useParams, useRouter } from "next/navigation";
import { trpc } from "../../../trpc/client";
import { useEffect } from 'react';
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
                <p className='font-semibold text-gray-400 mt-5'>{movie.tagline}</p>
            </div>
            <MovieTabs accentColor={mutedColor} movie={movie} />
        </div>
    );
}
