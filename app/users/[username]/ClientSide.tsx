"use client"

import { notFound, usePathname, useSearchParams } from "next/navigation";
import { trpc } from '@/trpc/client';


import MovieCard from '@/components/MediaCard';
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
                <div className="relative flex flex-row space-x-4 mt-4">                
                    {/* tabs */}
                    <button 
                        onClick={() => setActiveTab("movies")}
                        className={`px-3 py-1 rounded-xl hover:shadow-[0_0_20px_0] transition-shadow duration-150
                            ${activeTab === "movies" ? "text-foreground shadow-[0_0_20px_0]" : "text-gray-400"}
                        `}
                    ><span className="text-3xl lg:text-4xl font-bold">{userProfile.profileMovies.count}</span> {userProfile.profileMovies.count === 1 ? "movie" : "movies"}</button>
                    
                    <button 
                        onClick={() => setActiveTab("series")}
                        className={`px-3 py-1 rounded-xl hover:shadow-[0_0_20px_0] transition-shadow duration-150
                            ${activeTab === "series" ? "text-foreground shadow-[0_0_20px_0]" : "text-gray-400"}
                        `}
                    ><span className="text-3xl lg:text-4xl font-bold">{userProfile.profileSeries.count}</span> series</button>
                    
                    <button 
                        onClick={() => setActiveTab("more")}
                        className={`px-3 py-1 rounded-xl hover:shadow-[0_0_20px_0] transition-shadow duration-150
                            ${activeTab === "more" ? "text-foreground shadow-[0_0_20px_0]" : "text-gray-400"}
                        `}
                    ><span className="text-3xl lg:text-4xl font-bold"></span> more</button>
                </div>

                {/* obsession */}
                {activeTab === "movies" && userProfile.obsession &&
                    <div className="flex flex-row items-end space-x-4">
                        <div className="">
                            <p className="text-gray-400 text-xs md:text-sm">current obsession</p>
                            <div className="text-sm md:text-base md:text-lg font-bold">{userProfile.obsession.title}</div>
                        </div>
                        <MovieCard mediaItemType="movie" mediaItem={userProfile.obsession} size="xxs"/>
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