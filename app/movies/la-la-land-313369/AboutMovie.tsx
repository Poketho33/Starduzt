'use client'

import { Suspense } from 'react';
import Image from 'next/image';
import type { Credits, MovieByIdPartial, TMDBVideo } from "@/lib/types/movie";
import type { TabKey } from '@/components/common/MovieTabs';
import { imageLoaderPoster } from '@/lib/tmdb/imageLoader';

// import Awards from './Awards';
import { CoreCrew } from '@/components/common/AboutSections';
import { Videos, CoreCast } from './AboutSections';


type MovieTabsProps = {
    setActiveTab: (tab: TabKey) => void;
    movieDetails: MovieByIdPartial;
    movieCreditsPromise: Promise<Credits>;
    movieVideosPromise: Promise<TMDBVideo[]>;
};


export default function AboutMovie({ setActiveTab, movieDetails, movieCreditsPromise, movieVideosPromise }: MovieTabsProps) {

    return (
        <div className='flex flex-col w-full'>
            <div className="flex flex-row md:justify-start items-end justify-center md:mt-8 md:gap-8">
                {movieDetails.poster_path ? (
                    <div className="relative min-w-40 w-75 aspect-2/3 hidden md:block">
                        <Image
                            loader={imageLoaderPoster}
                            src={movieDetails.poster_path}
                            alt={`${movieDetails.title} poster`}
                            sizes="300px"
                            fill
                            className='object-cover'
                        />
                    </div>
                ) : (
                    <div className="min-w-40 w-75 aspect-2/3 flex items-center justify-center text-gray-400 text-xs select-none absolute top-0 left-0">
                        No Image
                    </div>
                )}

                <div className="text-xs md:text-sm xl:text-base max-w-100 lg:max-w-150 xl:max-w-175 space-y-6 md:space-y-12 place-self-center p-6 md:p-10">
                    {movieDetails.overview ? (
                        <p className=''>{movieDetails.overview}</p>
                    ) : (
                        <p className=''>No description for this movie</p>
                    )}

                    <Suspense fallback={
                        <></>
                    }>
                        <CoreCrew movieCreditsPromise={movieCreditsPromise} />
                    </Suspense>
                </div>
            </div>

            <div className="min-h-50 py-12">
                <Suspense fallback={
                    <div className='h-50 w-full flex items-center justify-center'>
                        <p className="text-center">Loading videos...</p>
                    </div>
                }>
                    <Videos movieVideosPromise={movieVideosPromise} />
                </Suspense>
            </div>

            {/* Main Cast */}
            <div className="p-6 md:p-8 flex flex-col items-center gap-4 relative">
                <h2 className="text-lg md:text-3xl" style={{ fontFamily: "var(--font-limelight)" }} >Core Cast</h2>
                <Suspense fallback={
                    <div>
                        <p className="">Loading core cast...</p>
                    </div>
                }>
                    <CoreCast movieCreditsPromise={movieCreditsPromise} />
                </Suspense>
                <button onClick={() => setActiveTab("credits")} className="absolute bottom-4 right-10 md:right-25 border-b-2 text-sm md:text-base">Full Cast & Crew</button>
            </div>

            {/* <Awards movieId={movieDetails.id} /> */}
        </div>
    )
}