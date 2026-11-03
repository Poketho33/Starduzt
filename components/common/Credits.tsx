'use client'

import Image from 'next/image';
import type { MovieById } from "@/lib/types/movie";

type Credits = {
    cast: Array<{
        credit_id: string;
        name: string;
        character: string;
        profile_path?: string;
    }>;
    crew: Array<{
        credit_id: string;
        name: string;
        job: string;
        profile_path?: string;
    }>;
};

type MovieTabsProps = {
    movie: MovieById;
};

export default function Credits({ movie }: MovieTabsProps) {
    const crewNum = movie.credits?.crew.length || 0;
    const castNum = movie.credits?.cast.length || 0;

    return (
        <div className='flex flex-row gap-x-12 px-12 py-6 w-full'>
            <div className="w-[50%]">
                <h2 className="text-xl font-semibold mb-4">
                    Cast ({castNum})
                </h2>

                {movie.credits && (
                    <div className="grid lg:grid-cols-4 gap-2 gap-y-4">
                        {movie.credits.cast
                            .map(c => (
                                <div key={c.credit_id}>
                                    <div className="w-[120px] h-[150px] overflow-hidden rounded-md inset-0 flex items-center justify-center pt-3 mb-2">
                                        {c.profile_path ? (
                                            <Image
                                                src={`https://image.tmdb.org/t/p/w200${c.profile_path}`}
                                                alt={c.name}
                                                height={150}
                                                width={120}
                                                sizes="120"
                                                className='object-cover'
                                                unoptimized
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs select-none">
                                                No Image
                                            </div>
                                        )}
                                    </div>
                                    <p className="font-semibold">{c.name}</p>
                                    <p className="text-[0.9rem] text-gray-400">{c.character}</p>
                                </div>
                            ))}
                    </div>
                )}
            </div>


            <div className="w-[50%]">
                <h2 className="text-xl font-semibold mb-4">
                    Crew ({crewNum})
                </h2>
                {movie.credits && (
                    <div className="grid lg:grid-cols-4 gap-2 gap-y-4">
                        {movie.credits.crew
                            .map(c => (
                                <div key={c.credit_id}>
                                    <div className="w-[120px] h-[150px] overflow-hidden rounded-md inset-0 flex items-center justify-center pt-3 mb-2">
                                        {c.profile_path ? (
                                            <Image
                                                src={`https://image.tmdb.org/t/p/w200${c.profile_path}`}
                                                alt={c.name}
                                                height={150}
                                                width={120}
                                                className='object-cover'
                                                unoptimized
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs select-none">
                                                No Image
                                            </div>
                                        )}
                                    </div>
                                    <p className="font-semibold">{c.name}</p>
                                    <p className="text-[0.9rem] text-gray-400">{c.job}</p>
                                </div>
                            ))}
                    </div>
                )}
            </div>
        </div>
    );
}