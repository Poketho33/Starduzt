import React, { useState, useRef, useEffect } from "react";
import { trpc } from '../trpc/client';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import clsx from "clsx";
import type { MovieById } from "../app/movies/[name]/page";

// all available tabs
type TabKey = "about" | "availability" | "credits" | "collection";

type MovieTabsProps = {
    accentColor?: string;
    movie: MovieById;
};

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

export default function MovieTabs({ accentColor = "#fff", movie }: MovieTabsProps) {
    const movieId = movie.id;
    const logo =
        movie.logos?.find(l => l.iso_639_1 === 'en') ??
        movie.logos?.[0] ??
        null;

    console.log(logo);

    const [activeTab, setActiveTab] = useState<TabKey>("about");
    const [hoverTab, setHoverTab] = useState<TabKey | null>(null);
    const [underlineStyle, setUnderlineStyle] = useState<React.CSSProperties>({});

    const [showAllCast, setshowAllCast] = useState(false);
    const [showAllCrew, setshowAllCrew] = useState(false);

    const tabRefs: Record<TabKey, React.RefObject<HTMLButtonElement | null>> = {
        about: useRef<HTMLButtonElement>(null),
        availability: useRef<HTMLButtonElement>(null),
        credits: useRef<HTMLButtonElement>(null),
        collection: useRef<HTMLButtonElement>(null),
    };

    useEffect(() => {
        const tabToUse = hoverTab || activeTab;  // prefer hoverTab if hovering
        const currentRef = tabRefs[tabToUse].current;
        if (currentRef) {
            setUnderlineStyle({
                width: currentRef.offsetWidth,
                left: currentRef.offsetLeft,
            });
        }
    }, [activeTab, hoverTab]);

    const searchQuery = trpc.tmdb.searchCrew.useQuery<Credits>(
        { query: movieId },
        {
            enabled: activeTab === "credits" && !!movieId && !isNaN(movieId),
            staleTime: Infinity // keeps the data cached indefinitely
        }
    );


    if (isNaN(movieId)) return notFound();
    const crewNum = searchQuery.data?.crew.length || 0;
    const castNum = searchQuery.data?.cast.length || 0;

    return (
        <div className="relative w-full min-h-[550px]">
            <div className="flex justify-center p-8">
                <button
                    ref={tabRefs.about}
                    onClick={() => setActiveTab("about")}
                    onMouseEnter={() => setHoverTab("about")}
                    onMouseLeave={() => setHoverTab(null)}
                    className={`pb-2 px-3 font-medium ${activeTab === "about" ? "text-white" : "text-gray-400"
                        }`}
                >
                    About
                </button>
                <button
                    ref={tabRefs.availability}
                    onClick={() => setActiveTab("availability")}
                    onMouseEnter={() => setHoverTab("availability")}
                    onMouseLeave={() => setHoverTab(null)}
                    className={`pb-2 px-3 font-medium ${activeTab === "availability" ? "text-white" : "text-gray-400"
                        }`}
                >
                    Availability
                </button>
                <button
                    ref={tabRefs.credits}
                    onClick={() => setActiveTab("credits")}
                    onMouseEnter={() => setHoverTab("credits")}
                    onMouseLeave={() => setHoverTab(null)}
                    className={`pb-2 px-3 font-medium ${activeTab === "credits" ? "text-white" : "text-gray-400"
                        }`}
                >
                    Credits
                </button>
                <button
                    ref={tabRefs.collection}
                    onClick={() => setActiveTab("collection")}
                    onMouseEnter={() => setHoverTab("collection")}
                    onMouseLeave={() => setHoverTab(null)}
                    className={`pb-2 px-3 font-medium ${activeTab === "collection" ? "text-white" : "text-gray-400"
                        }`}
                >
                    Collection
                </button>
            </div>

            <span
                className="absolute h-[2px] bg-white transition-all duration-300 -mt-8"
                style={{
                    width: underlineStyle.width,
                    left: underlineStyle.left,
                    backgroundColor: accentColor,
                }}
            />

            <div className="mt-4 text-white">
                {activeTab === "about" &&
                    <div className="">
                        <div className="relative w-full p-8 min-h-[450px] flex justify-center">
                            {movie.poster_path ? (
                                <Image
                                    src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                                    alt={`${movie.title} poster`}
                                    width={300}
                                    height={130}
                                    style={{ position: "absolute", bottom: "0", left: "0" }}
                                />
                            ) : (
                                <div className="w-[300px] h-full flex items-center justify-center text-gray-400 text-xs select-none absolute top-0 left-0">
                                    No Image
                                </div>
                            )}
                            {
                                movie.overview ? (
                                    <p className='max-w-[600px] pl-5 pt-5'>{movie.overview}</p>
                                ) : (
                                    <p className='max-w-[600px]'>No description for this movie</p>
                                )
                            }
                            {logo && (
                                <Image
                                    src={`https://image.tmdb.org/t/p/original${logo.file_path}`}
                                    alt={`${movie.title} logo`}
                                    width={350}
                                    height={100}
                                    style={{ position: "absolute", bottom: "30px", right: "30px" }}
                                />
                            )}
                        </div>
                        <div className="h-[200px]" style={{ backgroundColor: accentColor }}>
                            
                        </div>
                    </div>
                }

                {activeTab === "availability" &&
                    <p>Availability content here...</p>
                }

                {/* 
        // //////// //
          credits tab
        // //////// // 
      */}
                {activeTab === "credits" && (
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
                )}

                {activeTab === "collection" &&
                    <p>Collection content here...</p>
                }
            </div>
        </div>
    );
}