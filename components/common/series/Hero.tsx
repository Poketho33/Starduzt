'use client'

import type { Genre } from "@/lib/types/movie";
import Image from "next/image";

import { useEffect } from "react";
import { imageLoaderBackdrop, imageLoaderPoster } from "@/lib/tmdb/imageLoader";
import { SeriesByIdPartial } from "@/lib/types/series";
import UserSeriesButtons from "./UserSeriesButtons";

export function formatRuntime(minutes?: number) {
    if (!minutes || minutes <= 0) return null;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m.toString().padStart(2, "0")}`;
}

type Props = {
    series: SeriesByIdPartial;
};

export default function Hero({ series }: Props) {
    const yearStart = series.first_air_date ? series.first_air_date.split("-")[0] : "N/A";
    const yearEnd = series.last_air_date ? series.last_air_date.split("-")[0] : "N/A";
    const numSeasons = series.number_of_seasons ? series.number_of_seasons  : "N/A";

    // change colors globally
    useEffect(() => {
        document.documentElement.style.setProperty(
            "--secondary",
            series.colors.vibrant
        );
        document.documentElement.style.setProperty(
            "--tertiary",
            series.colors.darkMuted
        );
    }, [series.colors]);
    
    return (
        <div className="relative md:h-[65vh] pt-15 md:pt-0 md:flex md:flex-col md:justify-end">
            {series.backdrop_path && (
                <div className="relative h-[35vh] w-full select-none overflow-hidden md:absolute md:inset-0 md:h-full after:absolute after:inset-0 after:bg-linear-to-t md:after:bg-linear-to-r after:from-background after:from-0% md:after:from-20% after:to-transparent after:to-60%">
                    <Image
                        loader={imageLoaderBackdrop}
                        src={series.backdrop_path}
                        alt={`${series.name} backdrop`}
                        fill
                        sizes="100vw"
                        className='object-cover'
                        priority
                        fetchPriority='high'
                        
                    />
                    
                </div>
            )}

            <div className="w-full flex justify-between items-start md:items-end gap-4 -mt-10 px-4 sm:px-8 md:pt-8">
                <div className="w-full relative flex flex-col justify-end text-foreground">
                    <h1 className='font-bold text-xl sm:text-2xl md:text-3xl xl:text-4xl lg:max-w-[50%] line-clamp-3 mb-4 pb-1 overflow-hidden text-pretty font-notable'>{series.name}</h1>
                    
                    <div className="flex flex-col md:flex-row gap-2 md:items-center">
                        <p className="mr-3 text-sm md:text-base">
                            {`${yearStart} - ${yearEnd}`}
                            {` • ${numSeasons} ${numSeasons === 1 ? "season" : "seasons"}`}
                        </p>
                        <div className="flex flex-row flex-wrap gap-2 items-center">
                            {series.genres && series.genres.map((genre: Genre) => (
                                <p
                                    key={genre.id}
                                    className="bg-secondary inline-block text-gray-100 p-[6px] rounded-lg text-xs sm:text-sm md:text-base font-medium bg-opacity-0"
                                >
                                    {genre.name}
                                </p>
                            ))}
                        </div>
                    </div>
                    <p className='md:max-w-[40%] lg:max-w-[30%] text-sm md:text-base font-semibold text-gray-400 mt-2  md:mt-4'>{series.tagline}</p>
                </div>
                
                {series.poster_path ? (
                    <div className="relative min-w-25 w-42 aspect-2/3 rounded-xl -mt-3 overflow-hidden md:hidden shadow-[0px_0px_20px_6px] shadow-secondary/35">
                        <Image
                            loader={imageLoaderPoster}
                            src={series.poster_path}
                            alt={`${series.name} poster`}
                            fill
                            sizes="168px"
                            className='object-contain'
                        />
                    </div>
                ) : (
                    <div className="min-w-25 w-42 aspect-2/3 flex items-center justify-center text-gray-400 text-xs select-none absolute top-0 left-0">
                        No Image
                    </div>
                )}
            </div>

            <div className="w-full flex sm:justify-start justify-center px-4 sm:px-8 pt-3 sm:pt-0 md:pb-3" >
                <UserSeriesButtons seriesId={series.id}/>
            </div>
        </div>
    );
}