'use client'

import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/trpc/client';

import { Loader } from '@/components/Loader';

type Props = {
    tmdbId: number;
};

export default function Credits({ tmdbId }: Props) {
    const trpc = useTRPC();
    const query = useQuery(trpc.tmdb.getSeriesCredits.queryOptions({ query: tmdbId }));
    const credits = query.data;

    const crewNum = credits?.crew.length || 0;
    const castNum = credits?.cast.length || 0;

    if(query.isPending){
        return (
            <div className="py-6 w-full flex items-center justify-center">
                <Loader />
            </div>
        )
    }

    if(query.isError){
        return (
            <div className="py-6 w-full flex items-center justify-center">
                Failed to load credits.
            </div>
        )
    }

    return (
        <div className='flex flex-col sm:flex-row gap-6 md:gap-12 px-8 md:px-12 py-6 w-full'>
            <div className="w-full sm:w-1/2">
                <h2 className="text-lg md:text-xl font-semibold mb-4">Cast ({castNum})</h2>

                {credits && (
                    <div className="grid grid-cols-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {credits.cast
                            .map(c => (
                                <div key={c.id}>
                                    <div className="relative w-full aspect-4/5 overflow-hidden rounded-md inset-0 flex items-center justify-center mb-2">
                                        {c.profile_path ? (
                                            <Image
                                                src={`https://image.tmdb.org/t/p/w185${c.profile_path}`}
                                                alt={c.name}
                                                fill
                                                sizes="120"
                                                className='object-cover object-[0_20%]'
                                                unoptimized
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gray-900 text-gray-400 text-xs select-none">
                                                No Image
                                            </div>
                                        )}
                                    </div>
                                    <p className="font-semibold text-xs md:text-sm">{c.name}</p>
                                    <p className="text-xs md:text-sm text-gray-400">{c.roles.map((r) => r.character).join(" / ")}</p>
                                </div>
                            ))}
                    </div>
                )}
            </div>


            <div className="w-full sm:w-1/2">
                <h2 className="text-lg md:text-xl font-semibold mb-4">Crew ({crewNum})</h2>

                {credits && (
                    <div className="grid grid-cols-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {credits.crew
                            .map(c => (
                                <div key={c.id}>
                                    <div className="relative w-full aspect-4/5 overflow-hidden rounded-md inset-0 flex items-center justify-center mb-2">
                                        {c.profile_path ? (
                                            <Image
                                                src={`https://image.tmdb.org/t/p/w200${c.profile_path}`}
                                                alt={c.name}
                                                fill
                                                sizes='120px'
                                                className='object-cover object-[0_20%]'
                                                unoptimized
                                            />
                                        ) : (
                                            <div className="size-full flex items-center justify-center bg-gray-900 text-gray-400 text-xs select-none">
                                                No Image
                                            </div>
                                        )}
                                    </div>
                                    <p className="font-semibold text-xs md:text-sm">{c.name}</p>
                                    <p className="text-xs md:text-sm text-gray-400">{c.jobs.map((r) => r.job).join(" / ")}</p>
                                </div>
                            ))}
                    </div>
                )}
            </div>
        </div>
    );
}