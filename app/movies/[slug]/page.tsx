import 'server-only';

import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { TRPCError } from "@trpc/server";
import { trpc } from "@/trpc/server";
import Image from 'next/image';
import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';

import MovieTabs from './MovieTabs';
import ClientSide from './clientSide';

import type { Genre, MovieById } from '@/lib/types/movie';

type paramsType = Promise<{ slug: string }>;

function formatRuntime(minutes?: number) {
    if (!minutes || minutes <= 0) return null;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m.toString().padStart(2, "0")}`;
}

const getMovie = cache(async (id: number) => {
    try {
        return (await trpc.tmdb.searchMovieById({ query: id })) as MovieById;
    } catch (e) {
        if (e instanceof TRPCError && (e.code === "NOT_FOUND" || e.code === "BAD_REQUEST")) notFound();
        throw e;
    }
});

export default async function MoviePage({
    params,
}: {
    params: paramsType;
}) {
    const { slug } = await params;
    const parts = slug?.split("-") ?? [];
    const id = Number(parts[parts.length - 1]);
    if (isNaN(id)) notFound();

    const movie = await getMovie(id);

    const correctSlug = slugifyMovie(movie.title, movie.id);
    if (slug !== correctSlug) {
        redirect(`/movies/${correctSlug}`);
    }
    
    const year = movie.release_date ? movie.release_date.split("-")[0] : "N/A";
    const runtimeFormatted = formatRuntime(movie.runtime);

    return (
        <div className="relative">
            {movie.backdrop_path && (
                <div className="w-full h-[650px] absolute inset-0">
                    <Image
                        src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
                        alt={`${movie.title} backdrop`}
                        fill
                        style={{ objectFit: 'cover' }}
                        priority
                        fetchPriority='high'
                    />
                    
                </div>
            )}

            <div
                className="relative h-[650px] p-8 pb-6 text-foreground flex flex-col justify-end"
                style={{
                    backgroundImage:
                        `linear-gradient(to right, var(--background) 20%, rgba(0,0,0,0) 60%)`,
                }}
            >
                <h1
                    className='font-bold text-6xl max-w-[620px] max-h-[200px] line-clamp-3 mb-4 pb-1 overflow-hidden'
                    style={{
                        textWrap: "pretty",
                    }}
                >
                    {movie.title}
                </h1>
                <div className="flex flex-row gap-2 items-center justify-start">
                    <p className="mr-3">
                        {year}
                        {runtimeFormatted ? ` • ${runtimeFormatted}` : ""}
                    </p>
                    {movie.genres && movie.genres.map((genre: Genre) => (
                        <p
                            key={genre.id}
                            className="bg-secondary inline-block text-gray-100 p-[6px] rounded-lg text-[0.9rem] font-medium bg-opacity-0"
                        >
                            {genre.name}
                        </p>
                    ))}
                </div>
                <p className='max-w-[500px] font-semibold text-gray-400 mt-4'>{movie.tagline}</p>
                
                <ClientSide movie={movie}/>
            </div>

            <MovieTabs movie={movie} />
        </div>
    );
}
