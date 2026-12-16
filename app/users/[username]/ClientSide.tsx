"use client"

import React, { useState, useRef, useEffect } from "react";
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { trpc } from '@/trpc/client';


import MovieCard from '@/components/MovieCard';
import { Loader } from '@/components/Loader';
import MoviesData from './MoviesData';
import SeriesData from "./SeriesData";
import MoreData from "./MoreData";

type Props = {
    username: string;
}

const TABS = ["movies", "series", "more"] as const;
type TabKey = (typeof TABS)[number];

const isTabKey = (v: string | null): v is TabKey =>
    TABS.includes(v as TabKey);

export default function ClientSide({ username, }: Props) {
    const { data, isLoading } = trpc.user.getUserProfile.useQuery({ username });

    const pathname = usePathname();
    const searchParams = useSearchParams();

    const tabParam = searchParams.get("tab");
    const activeTab: TabKey = isTabKey(tabParam) ? tabParam : "movies";

    const setActiveTab = (tab: TabKey) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", tab);
        window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
    };

    // tab animation
    const [hoverTab, setHoverTab] = useState<TabKey | null>(null);
    const [underlineStyle, setUnderlineStyle] = useState<React.CSSProperties>({});

    const tabRefs: Record<TabKey, React.RefObject<HTMLButtonElement | null>> = {
        movies: useRef<HTMLButtonElement>(null),
        series: useRef<HTMLButtonElement>(null),
        more: useRef<HTMLButtonElement>(null),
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

    if(isLoading){
        return (
            <div className='flex space-y-4 items-center justify-center pt-4 xl:pt-12'>                
                <Loader />
            </div>
        )
    }

    if (!data?.userProfile) notFound();
    const userProfile = data.userProfile;
    
    return (
        <div className='flex flex-col gap-6 md:gap-8 items-center xl:items-start pt-4 xl:pt-0'>
            <div className="flex flex-col md:flex-row items-center md:items-end justify-between w-full gap-6">
                <div className="relative flex flex-row space-x-8 mt-4">
                    {/* <p className="text-sm md:text-base"><span className="text-3xl lg:text-4xl font-bold">{userProfile.profileMovies.count}</span> {userProfile.profileMovies.count === 1 ? "movie" : "movies"}</p>
                    <p className="text-sm md:text-base"><span className="text-3xl lg:text-4xl font-bold">-</span> series</p> */}
                
                    {/* tabs */}
                    <button 
                        ref={tabRefs["movies"]}
                        onClick={() => setActiveTab("movies")}
                        onMouseEnter={() => setHoverTab("movies")}
                        onMouseLeave={() => setHoverTab(null)}
                        className={`
                            ${activeTab === "movies" ? "text-foreground" : "text-gray-400"}
                        `}
                    ><span className="text-3xl lg:text-4xl font-bold">{userProfile.profileMovies.count}</span> {userProfile.profileMovies.count === 1 ? "movie" : "movies"}</button>
                    
                    <button 
                        ref={tabRefs["series"]}
                        onClick={() => setActiveTab("series")}
                        onMouseEnter={() => setHoverTab("series")}
                        onMouseLeave={() => setHoverTab(null)}
                        className={`
                            ${activeTab === "series" ? "text-foreground" : "text-gray-400"}
                        `}
                    ><span className="text-3xl lg:text-4xl font-bold">-</span> series</button>
                    
                    <button 
                        ref={tabRefs["more"]}
                        onClick={() => setActiveTab("more")}
                        onMouseEnter={() => setHoverTab("more")}
                        onMouseLeave={() => setHoverTab(null)}
                        className={`
                            ${activeTab === "more" ? "text-foreground" : "text-gray-400"}
                        `}
                    ><span className="text-3xl lg:text-4xl font-bold"></span> more</button>

                    
                    <div
                        className="absolute -bottom-1 h-[2px] transition-all duration-300 bg-secondary"
                        style={{
                            width: underlineStyle.width,
                            left: underlineStyle.left,
                        }}
                    />
                </div>

                {/* obsession */}
                {activeTab === "movies" && userProfile.obsession &&
                    <div className="flex flex-row items-end space-x-4">
                        <div className="">
                            <p className="text-gray-400 text-xs md:text-sm">current obsession</p>
                            <div className="text-sm md:text-base md:text-lg font-bold">{userProfile.obsession.title}</div>
                        </div>
                        <MovieCard movie={userProfile.obsession} size="xxs"/>
                    </div>
                }
            </div>

            {activeTab === "movies" && 
                <MoviesData username={username} userProfile={userProfile} />
            }

            {activeTab === "series" && 
                <SeriesData username={username} userProfile={userProfile} />
            }

            {activeTab === "more" &&
                <MoreData />
            }
            
        </div>
    )
}