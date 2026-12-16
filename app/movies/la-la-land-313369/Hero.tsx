'use client'

import { useEffect } from "react";

import type { Genre, MovieByIdPartial } from "@/lib/types/movie";

import { formatRuntime } from "@/components/common/Hero";

import UserMovieButtons from "./UserMovieButtons";
import Starfield from "./StarField";
import MadeBy from "./MadeBy";
import { HeroCharactersSVG, HeroLamppostSVG } from "./HeroSVG";



type Props = {
    movie: MovieByIdPartial;
};

export default function Hero({ movie }: Props) {
    const year = movie.release_date ? movie.release_date.split("-")[0] : "N/A";
    const runtimeFormatted = formatRuntime(movie.runtime);

    // change colors globally
    useEffect(() => {
        document.documentElement.style.setProperty(
            "--secondary",
            "#43386B"
        );
        document.documentElement.style.setProperty(
            "--tertiary",
            "#3C3938"
        );
    }, []);
    
    return (
        <div className="">
            <div className="relative pt-40 bg-secondary">
                <Starfield count={50} />

                <div className="size-full flex justify-center items-end px-12 overflow-hidden">
                    <div className="relative flex flex-col justify-center items-center text-foreground gap-4">
                        <h2 className="text-xs sm:text-sm md:text-base pb-2">{movie.tagline}</h2>
                        <h1 style={{ fontFamily: "var(--font-limelight)" }} className={`text-4xl sm:text-5xl md:text-6xl lg:text-7xl 2xl:text-8xl line-clamp-3 mb-4 pb-1 overflow-hidden`}>{movie.title}</h1>
                    
                        <div className="flex">
                            <div className="w-10 h-2 bg-yellow-400"></div>
                            <div className="w-10 h-2 bg-red-400"></div>
                            <div className="w-10 h-2 bg-blue-400"></div>
                            <div className="w-10 h-2 bg-green-400"></div>
                        </div>

                        <p style={{ fontFamily: "var(--font-limelight)" }} className={`mt-4 text-2xl`}>
                            {year}
                            {runtimeFormatted ? ` • ${runtimeFormatted}` : ""}
                        </p>

                        <div className="flex text-sm md:text-base gap-6">
                            {movie.genres && movie.genres.map((genre: Genre) => (
                                <p
                                    key={genre.id}
                                    className="text-xs sm:text-sm md:text-base w-fit font-medium"
                                >
                                    {genre.name}
                                </p>
                            ))}
                        </div>

                        <div className="mt-6">
                            <UserMovieButtons movieId={movie.id} />
                        </div>

                        <div className="w-20 sm:w-25 md:w-30 lg:w-35 xl:w-40 mt-10 sm:mt-15 md:mt-20 aspect-square fill-foreground">
                            <HeroCharactersSVG />
                        </div>
                    </div>

                    {/* background items - all flashing in sync maybe add randomizer later */}
                    {/* right */}
                    <div className="w-3/110 aspect-319/39 absolute right-1/5 -bottom-1 fill-foreground">
                        <HeroLamppostSVG />
                        <div className="w-4/1 aspect-square absolute -right-7/5 -top-2/11 bg-foreground/10 rounded-full animate-pulse"></div>
                    </div>
                    <div className="w-2/110 aspect-319/39 absolute right-3/10 -bottom-1 fill-foreground">
                        <HeroLamppostSVG />
                        <div className="w-4/1 aspect-square absolute -right-7/5 -top-2/11 bg-foreground/10 rounded-full animate-pulse"></div>
                    </div>
                    <div className="w-1/110 aspect-319/39 absolute right-2/5 -bottom-1 fill-foreground">
                        <HeroLamppostSVG />
                        <div className="w-4/1 aspect-square absolute -right-7/5 -top-2/11 bg-foreground/10 rounded-full animate-pulse"></div>
                    </div>
                    
                    {/* left */}
                    <div className="w-3/110 aspect-319/39 absolute left-1/5 -bottom-1 fill-foreground">
                        <HeroLamppostSVG />
                        <div className="w-4/1 aspect-square absolute -right-7/5 -top-2/11 bg-foreground/10 rounded-full animate-pulse"></div>
                    </div>
                    <div className="w-2/110 aspect-319/39 absolute left-3/10 -bottom-1 fill-foreground">
                        <HeroLamppostSVG />
                        <div className="w-4/1 aspect-square absolute -right-7/5 -top-2/11 bg-foreground/10 rounded-full animate-pulse"></div>
                    </div>
                    <div className="w-1/110 aspect-319/39 absolute left-2/5 -bottom-1 fill-foreground">
                        <HeroLamppostSVG />
                        <div className="w-4/1 aspect-square absolute -right-7/5 -top-2/11 bg-foreground/10 rounded-full animate-pulse"></div>
                    </div>


                {/*                     
                    <div className="w-3/5 h-full relative">
                        <div className="w-9/10 aspect-square absolute bg-secondary brightness-75 right-30 -bottom-50 rounded-full z-10"></div>


                        <div className="w-14 aspect-319/39 absolute z-20 right-70 -bottom-1 fill-foreground">
                            <HeroLamppostSVG />
                        </div>
                        <div className="w-50 aspect-square absolute z-19 right-53 bottom-80 bg-foreground/10 rounded-full animate-pulse"></div>

                        <div className="w-80 aspect-square absolute z-21 right-110 -bottom-1 fill-foreground">
                            <HeroCharactersSVG />
                        </div>

                        <div className="w-12 items-end absolute fill-foreground left-23 bottom-124 z-12 flex flex-col">
                            <div className="w-6 aspect-square rounded-full">
                                <StarSVG />
                            </div>
                            <div className="w-6 aspect-square rounded-full mr-5">
                                <StarSVG />
                            </div>
                        </div>

                        <div className="w-10 items-end absolute fill-foreground right-26 bottom-8 z-9 flex flex-col gap-2">
                            <div className="w-7 aspect-square rounded-full">
                                <StarSVG />
                            </div>
                            <div className="w-7 aspect-square rounded-full mr-3">
                                <StarSVG />
                            </div>
                        </div>

                        <div className="w-10 aspect-140/58 absolute stroke-8 stroke-foreground fill-none right-80 bottom-135 z-22">
                            <svg viewBox="0 0 58 140" xmlns="http://www.w3.org/2000/svg">
                                <path 
                                    d="M31.8759 87.526C-23.5732 118.934 18.7248 167.302 51.9018 100.992C52.3759 100.045 52.6375 98.9495 52.6375 97.8899L52.6375 12C52.6375 8.13401 49.5035 5 45.6375 5H43.5514C39.7193 5 36.5995 8.08127 36.5519 11.9131L35.6902 81.2804C35.658 83.8759 34.1344 86.2467 31.8759 87.526Z"
                                />
                            </svg>
                        </div>
                    </div> */}
                </div>
            </div>

            {/* <div className="py-15 px-12 md:flex md:flex-col gap-6 text-foreground relative">

                <div className="flex justify-between">
                    <p style={{ fontFamily: "var(--font-limelight)" }} className={` text-2xl`}>
                        / {year}
                        {runtimeFormatted ? ` • ${runtimeFormatted}` : ""}
                    </p>
                    <div className="flex">
                        <div className="w-10 h-1/3 bg-yellow-400"></div>
                        <div className="w-10 h-1/3 bg-red-400"></div>
                        <div className="w-10 h-1/3 bg-blue-400"></div>
                        <div className="w-10 h-1/3 bg-green-400"></div>
                    </div>
                </div>

                <div className="flex flex-col text-sm md:text-base">
                    {movie.genres && movie.genres.map((genre: Genre) => (
                        <p
                            key={genre.id}
                            className="w-fit font-medium"
                        >
                            {genre.name}
                        </p>
                    ))}
                </div>

                <UserMovieButtons movieId={movie.id} />
            </div> */}

            <MadeBy />
        </div>
    );
}