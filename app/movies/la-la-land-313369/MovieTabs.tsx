'use client';

import React, { useState, useRef, useEffect, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Credits, MovieByIdPartial, TMDBVideo } from "@/lib/types/movie";

import { isTabKey, TabKey, TABS } from "@/components/common/MovieTabs";

import AboutMovie from "./AboutMovie";
import Availability from "@/components/common/Availability";
import CreditsSection from "@/components/common/Credits";

type MovieTabsProps = {
    movieDetails: MovieByIdPartial;
    movieCreditsPromise: Promise<Credits>;
    movieVideosPromise: Promise<TMDBVideo[]>;
};

export default function MovieTabs({ movieDetails, movieCreditsPromise, movieVideosPromise }: MovieTabsProps) {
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
                top: currentRef.offsetTop,
            });
        }
    }, [activeTab, hoverTab]);

    return (
        <div className="relative w-full px-8 md:px-12 lg:px-20 xl:px-30 flex flex-col lg:flex-row py-10 gap-8 md:gap-15 xl:gap-30 text-foreground ">
            <div className="flex flex-row lg:flex-col justify-center lg:justify-start items-center lg:items-start min-w-fit gap-2 lg:gap-0 flex-wrap">
                {TABS.map((key) => (
                    <button
                        key={key}
                        ref={tabRefs[key]}
                        onClick={() => setActiveTab(key)}
                        onMouseEnter={() => setHoverTab(key)}
                        onMouseLeave={() => setHoverTab(null)}
                        className={`text-sm py-1 md:text-lg font-medium text-start px-3 lg:px-0 rounded-full
                            ${activeTab === key ? "text-foreground bg-secondary lg:bg-transparent" : "text-gray-400"}
                        `}
                    >
                        {key.replace(/_/g, " ")}
                    </button>
                ))}
            </div>

            <span
                className="hidden lg:flex absolute left-12 xl:left-22 size-0 transition-position duration-300 mt-2
                    border-t-10 border-t-transparent
                    border-b-10 border-b-transparent
                    border-l-15 border-l-secondary
                "
                style={{
                    top: underlineStyle.top,
                }}
            />

            {activeTab === "about" &&
                <AboutMovie setActiveTab={setActiveTab} movieDetails={movieDetails} 
                    movieCreditsPromise={movieCreditsPromise} 
                    movieVideosPromise={movieVideosPromise}
                />
            }

            {activeTab === "availability" &&
                <Availability movie={movieDetails} />
            }
            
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