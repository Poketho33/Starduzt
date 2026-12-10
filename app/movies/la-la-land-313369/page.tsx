import 'server-only';

import { cache } from "react";
import { notFound } from "next/navigation";
import { TRPCError } from "@trpc/server";
import { trpc } from "@/trpc/server";
import Image from 'next/image';
import { connection } from 'next/server';

import MovieTabs from '@/components/common/MovieTabs';
// import ClientSide from './clientSide';

import type { Genre, MovieById } from '@/lib/types/movie';
import UserMovieButtons from '@/components/common/UserMovieButtons';

function formatRuntime(minutes?: number) {
    if (!minutes || minutes <= 0) return null;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m.toString().padStart(2, "0")}`;
}

const getMovie = cache(async (id: number) => {
    try {
        return (await trpc.tmdb.getMovieDetails({ query: id })) as MovieById;
    } catch (e) {
        if (e instanceof TRPCError && (e.code === "NOT_FOUND" || e.code === "BAD_REQUEST")) notFound();
        throw e;
    }
});

export default async function MoviePage() {
    // add await connection or trpc context complains of cookies, maybe there is a better way of doing this?
    await connection();

    const id = 313369; // TMDBId
    const movieDetails = await getMovie(id);
    
    const year = movieDetails.release_date ? movieDetails.release_date.split("-")[0] : "N/A";
    const runtimeFormatted = formatRuntime(movieDetails.runtime);

    // promises
    const movieCreditsPromise = trpc.tmdb.getCredits({ query: id });
    const movieLogoPromise = trpc.tmdb.getLogo({ query: id });
    const movieVideosPromise = trpc.tmdb.getVideos({ query: id });
    
    let movieCollectionPromise = null;
    if (movieDetails.belongs_to_collection != null) {
        movieCollectionPromise = trpc.tmdb.getCollection({ 
            query: movieDetails.belongs_to_collection.id 
        });
    }

    return (
        <div className="relative">
            {movieDetails.backdrop_path && (
                <div className="w-full h-[650px] absolute inset-0">
                    <Image
                        src={`https://image.tmdb.org/t/p/original${movieDetails.backdrop_path}`}
                        alt={`${movieDetails.title} backdrop`}
                        fill
                        className='object-cover'
                        priority
                        fetchPriority='high'
                        unoptimized
                    />
                    
                </div>
            )}

            <div
                className="relative h-[650px] p-8 pb-6 text-foreground flex flex-col justify-end bg-linear-to-r from-background from-20% to-transparent to-60%"
            >
                <h1
                    className='font-notable text-6xl max-w-[620px] max-h-[200px] line-clamp-3 mb-4 pb-1 overflow-hidden text-pretty'
                >
                    {movieDetails.title}
                </h1>
                <div className="flex flex-row gap-2 items-center justify-start">
                    <p className="mr-3">
                        {year}
                        {runtimeFormatted ? ` • ${runtimeFormatted}` : ""}
                    </p>
                    {movieDetails.genres && movieDetails.genres.map((genre: Genre) => (
                        <p
                            key={genre.id}
                            className="bg-secondary inline-block text-gray-100 p-[6px] rounded-lg text-[0.9rem] font-medium bg-opacity-0"
                        >
                            {genre.name}
                        </p>
                    ))}
                </div>
                <p className='max-w-[500px] font-semibold text-gray-400 mt-4'>{movieDetails.tagline}</p>
                
                <UserMovieButtons movieId={movieDetails.id} />
                <p className="text-xs text-gray-400">*custom page example*</p>
            </div>

            <MovieTabs movieDetails={movieDetails} 
                movieCreditsPromise={movieCreditsPromise} movieLogoPromise={movieLogoPromise} 
                movieVideosPromise={movieVideosPromise} movieCollectionPromise={movieCollectionPromise}
            />
        </div>
    );
}
