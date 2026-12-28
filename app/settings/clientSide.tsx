'use client'

import React, { useState, useRef, useEffect } from "react";
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from '@/trpc/client';

import ProfileSettings from "./ProfileSettings";
import ProfileData from "./ProfileData";
import ProfileMovies from "./ProfileMovies";
import Preferences from "./Preferences";
import { Loader } from "@/components/Loader";
import ProfileSeries from "./ProfileSeries";

const TABS = ["profile", "movies", "series", "data", "preferences"] as const;
type TabKey = (typeof TABS)[number];

const isTabKey = (v: string | null): v is TabKey =>
    TABS.includes(v as TabKey);


export default function SettingsPage() { 
    const trpc = useTRPC();

    const { data, isLoading } = useQuery(trpc.settings.getSettings.queryOptions());

    const pathname = usePathname();
    const searchParams = useSearchParams();

    const tabParam = searchParams.get("tab");
    const activeTab: TabKey = isTabKey(tabParam) ? tabParam : "profile";

    const setActiveTab = (tab: TabKey) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", tab);
        window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
    };

    // tab animation
    const [hoverTab, setHoverTab] = useState<TabKey | null>(null);
    const [underlineStyle, setUnderlineStyle] = useState<React.CSSProperties>({});

    const tabRefs: Record<TabKey, React.RefObject<HTMLButtonElement | null>> = {
        profile: useRef<HTMLButtonElement>(null),
        movies: useRef<HTMLButtonElement>(null),
        series: useRef<HTMLButtonElement>(null),
        data: useRef<HTMLButtonElement>(null),
        preferences: useRef<HTMLButtonElement>(null),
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

    if(isLoading) return (
        <div className='flex flex-col space-y-4 items-center justify-center pt-4 xl:pt-12'>                
            <Loader />
        </div>
    )

    if(!data?.userProfile) notFound();

    return (
        <div className="flex flex-col items-center">         
            <div className="relative w-fit flex justify-center gap-2 md:gap-4 mt-4 mb-12 pb-2 flex-wrap md:flex-nowrap">
                {TABS.map((key) => (
                    <button
                        key={key}
                        ref={tabRefs[key]}
                        onClick={() => setActiveTab(key)}
                        onMouseEnter={() => setHoverTab(key)}
                        onMouseLeave={() => setHoverTab(null)}
                        className={`py-2 px-3 font-bold rounded-full ${
                            activeTab === key ? "text-foreground bg-secondary md:bg-transparent" : "text-gray-400"
                        }`}
                    >
                        {key}
                    </button>
                ))}

                <span
                    className="hidden md:block absolute bottom-0 h-[2px] transition-all duration-300 bg-secondary"
                    style={{
                        width: underlineStyle.width,
                        left: underlineStyle.left,
                    }}
                />
            </div>


            {activeTab === "profile" && 
                <ProfileSettings profile={data.userProfile} />
            }

            {activeTab === "movies" && 
                <ProfileMovies profile={data.userProfile} />
            }

            {activeTab === "series" && 
                <ProfileSeries profile={data.userProfile} />
            }

            {activeTab === "data" &&
                <ProfileData />
            }

            {activeTab === "preferences" &&
                <Preferences />
            }
        </div>
    )
}