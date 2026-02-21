'use client'

import { useState } from "react";
import { trpc } from '@/trpc/client';
import Image from 'next/image';
import clsx from "clsx";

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
    movieId: number;
};

export default function Credits({ movieId }: MovieTabsProps) {
    const searchQuery = trpc.tmdb.searchCrew.useQuery<Credits>(
        { query: movieId },
        {
            enabled: !!movieId,
        }
    );

    const crewNum = searchQuery.data?.crew.length || 0;
    const castNum = searchQuery.data?.cast.length || 0;

    const [showAllCast, setshowAllCast] = useState(false);
    // const [showAllCrew, setshowAllCrew] = useState(false);

    return (
        <>
        {searchQuery.isLoading && <p>Loading credits...</p>}
        {searchQuery.error && <p>Error loading credits</p>}

        {/* Crew */}
        <h2 className="text-xl font-semibold mb-4">
            Crew ({crewNum})
        </h2>

        {/* Cast */}
        <h2 className="text-xl font-semibold mb-4">
            Cast ({castNum})
        </h2>

        {searchQuery.data && searchQuery.data.cast.length > 16 && !showAllCast ? (
            <button
                onClick={() => setshowAllCast(true)}
                className="mt-4 px-4 py-2 bg-gray-700 rounded hover:bg-gray-600"
            >
                Show More
            </button>
        ) : (
            <button
                onClick={() => setshowAllCast(false)}
                className="mt-4 px-4 py-2 bg-gray-700 rounded hover:bg-gray-600"
            >
                Show Less
            </button>
        )}

        {searchQuery.data && (
                <>
                    <div
                        className={clsx(
                            "relative w-full overflow-hidden",
                            !showAllCast && "max-h-[300px]"
                        )}
                    >
                        <div className="grid lg:grid-cols-8 gap-4">
                            {searchQuery.data.cast
                                .slice(0, showAllCast ? searchQuery.data.cast.length : 16)
                                .map(c => (
                                    <div key={c.credit_id}>
                                        <div className="w-[130px] h-[160px] overflow-hidden rounded inset-0 flex items-center justify-center pt-3 mb-2">
                                            {c.profile_path ? (
                                                <Image
                                                    src={`https://image.tmdb.org/t/p/w200${c.profile_path}`}
                                                    alt={c.name}
                                                    height={160}
                                                    width={130}
                                                    style={{ objectFit: "cover" }}
                                                    priority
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

                        {/* gradient overlay if not showing all cast */}
                        {!showAllCast && (
                            <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none"
                                style={{
                                    background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)"
                                }}
                            />
                        )}
                    </div>
                </>
        )}
    </>
    );
}