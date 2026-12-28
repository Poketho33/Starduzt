'use client'

import Image from 'next/image';
import { imageLoaderPoster } from '@/lib/tmdb/imageLoader';

import type { TabKey } from './SeriesTabs';
import type { SeriesByIdPartial } from '@/lib/types/series';

import { Logo } from '../AboutSections';
import { CoreCast, CoreCrew, Videos } from './AboutSections';
import Awards from './Awards';

type Props = {
    setActiveTab: (tab: TabKey) => void;
    seriesDetails: SeriesByIdPartial;
};


export default function AboutSeries({ setActiveTab, seriesDetails }: Props) {

    return (
        <>
            <div className="w-full flex flex-row md:justify-start lg:justify-between items-end justify-center md:mt-8 md:gap-8">
                {seriesDetails.poster_path ? (
                    <div className="relative min-w-40 w-75 aspect-2/3 hidden md:block">
                        <Image
                            loader={imageLoaderPoster}
                            src={seriesDetails.poster_path}
                            alt={`${seriesDetails.name} poster`}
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
                    {seriesDetails.overview ? (
                        <p className=''>{seriesDetails.overview}</p>
                    ) : (
                        <p className=''>No description for this movie</p>
                    )}

                    <CoreCrew seriesDetails={seriesDetails} tmdbId={seriesDetails.id} />
                </div>

                <div className="w-87.5 hidden lg:block">
                    <Logo movieTitle={seriesDetails.name} tmdbId={seriesDetails.id} />
                </div>
            </div>

            <div className="min-h-50 bg-secondary">
                <Videos tmdbId={seriesDetails.id} />
            </div>

            {/* Main Cast */}
            <div className="p-6 md:p-8 flex flex-col items-center gap-4 relative">
                <h2 className="text-lg md:text-2xl font-notable">Core Cast</h2>
                <CoreCast tmdbId={seriesDetails.id} />
                <button onClick={() => setActiveTab("credits")} className="absolute bottom-4 right-10 md:right-25 border-b-2 text-sm md:text-base">Full Cast & Crew</button>
            </div>

            <Awards movieId={seriesDetails.id} />
        
        </>
    )
}