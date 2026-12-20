'use client';

import React, { useState, useRef, useEffect, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Collection, Credits, MovieByIdPartial, MovieLogoPartial, TMDBVideo } from "@/lib/types/movie";

import AboutMovie from "./AboutSeries";
import { SeriesByIdPartial } from "@/lib/types/series";
import AboutSeries from "./AboutSeries";
// import Availability from "./Availability";
import CreditsSection from "../Credits";

// all available tabs
export const TABS = ["about", "availability", "credits", "more_like_this"] as const;
export type TabKey = (typeof TABS)[number];

export const isTabKey = (v: string | null): v is TabKey =>
    TABS.includes(v as TabKey);

type SeriesTabsProps = {
    seriesDetails: SeriesByIdPartial;
    movieCreditsPromise: Promise<Credits>;
    movieLogoPromise: Promise<MovieLogoPartial | null>;
    // movieVideosPromise: Promise<TMDBVideo[]>;
    // movieCollectionPromise: Promise<Collection> | null;
};

export default function SeriesTabs({ seriesDetails, movieLogoPromise, movieCreditsPromise }: SeriesTabsProps) {
    // tab selection
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const tabParam = searchParams.get("tab");
    const activeTab: TabKey = isTabKey(tabParam) ? tabParam : "about";

    const setActiveTab = (tab: TabKey) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", tab);
        window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
    };

    // tab animation
    const [hoverTab, setHoverTab] = useState<TabKey | null>(null);
    const [underlineStyle, setUnderlineStyle] = useState<React.CSSProperties>({});

    const tabRefs: Record<TabKey, React.RefObject<HTMLButtonElement | null>> = {
        about: useRef<HTMLButtonElement>(null),
        availability: useRef<HTMLButtonElement>(null),
        credits: useRef<HTMLButtonElement>(null),
        more_like_this: useRef<HTMLButtonElement>(null),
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

    return (
        <div className="relative w-full min-h-[550px]">
            <div className="flex flex-wrap [flex-wrap:balance] gap-4 justify-center p-8 font-notable">
                {TABS.map((key) => (
                    <button
                        key={key}
                        ref={tabRefs[key]}
                        onClick={() => setActiveTab(key)}
                        onMouseEnter={() => setHoverTab(key)}
                        onMouseLeave={() => setHoverTab(null)}
                        className={`py-1 px-3 text-sm md:text-base font-medium 
                            ${activeTab === key ? "text-white bg-secondary md:bg-background rounded-xl" : "text-gray-400"}
                        `}
                    >
                        {key.replace(/_/g, " ")}
                    </button>
                ))}
            </div>

            <span
                className="hidden md:flex absolute h-[2px] transition-all duration-300 -mt-8 bg-secondary"
                style={{
                    width: underlineStyle.width,
                    left: underlineStyle.left,
                }}
            />

            {activeTab === "about" &&
                <AboutSeries setActiveTab={setActiveTab} seriesDetails={seriesDetails} 
                    movieLogoPromise={movieLogoPromise} movieCreditsPromise={movieCreditsPromise} 
                    // movieVideosPromise={movieVideosPromise} movieCollectionPromise={movieCollectionPromise}
                />
            }

            {/* {activeTab === "availability" &&
                <Availability movie={movieDetails} />
            } */}
            
            {activeTab === "credits" &&
                <Suspense fallback={
                    <>
                        <p className="">Loading credits...</p>
                    </>
                }>
                    <CreditsSection movieCreditsPromise={movieCreditsPromise} />
                </Suspense>
            }

            {activeTab === "more_like_this" &&
                <p>More like more_like_this content here...</p>
            }
        </div>
    );
}