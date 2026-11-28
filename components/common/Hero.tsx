'use client'

import type { Genre, MovieByIdPartial } from "@/lib/types/movie";
import Image from "next/image";

import UserMovieButtons from "./UserMovieButtons";
import { useEffect } from "react";

export function formatRuntime(minutes?: number) {
    if (!minutes || minutes <= 0) return null;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m.toString().padStart(2, "0")}`;
}

type Props = {
    movie: MovieByIdPartial;
};

export default function Collection({ movie }: Props) {
    const year = movie.release_date ? movie.release_date.split("-")[0] : "N/A";
    const runtimeFormatted = formatRuntime(movie.runtime);

    // change colors globally
    useEffect(() => {
        document.documentElement.style.setProperty(
            "--secondary",
            movie.colors.vibrant
        );
        document.documentElement.style.setProperty(
            "--tertiary",
            movie.colors.darkMuted
        );
    }, [movie.colors]);
    
    return (
        <div className="relative h-[40vh] md:h-[65vh]">
            {movie.backdrop_path && (
                <div className="w-full h-full absolute inset-0">
                    <Image
                        src={`https://image.tmdb.org/t/p/w1920${movie.backdrop_path}`}
                        alt={`${movie.title} backdrop`}
                        fill
                        className='object-cover'
                        priority
                        fetchPriority='high'
                        unoptimized
                    />
                    
                </div>
            )}

            <div className="relative w-full h-full p-8 pb-6 text-foreground flex flex-col justify-end bg-linear-to-t md:bg-linear-to-r from-background from-20% to-transparent to-60%">
                <h1 className='font-bold text-2xl md:text-4xl xl:text-5xl lg:max-w-[50%] line-clamp-3 mb-4 pb-1 overflow-hidden text-pretty font-notable'>{movie.title}</h1>
                
                <div className="flex flex-col md:flex-row gap-2 md:items-center">
                    <p className="mr-3 text-sm md:text-base">
                        {year}
                        {runtimeFormatted ? ` • ${runtimeFormatted}` : ""}
                    </p>
                    <div className="flex flex-row gap-2 items-center">
                        {movie.genres && movie.genres.map((genre: Genre) => (
                            <p
                                key={genre.id}
                                className="bg-secondary inline-block text-gray-100 p-[6px] rounded-lg text-[0.9rem] font-medium bg-opacity-0"
                            >
                                {genre.name}
                            </p>
                        ))}
                    </div>
                </div>
                <p className='md:max-w-[40%] lg:max-w-[30%] text-sm md:text-base font-semibold text-gray-400 mt-4'>{movie.tagline}</p>
                
                <UserMovieButtons movieId={movie.id}/>
            </div>
        </div>
    );
}