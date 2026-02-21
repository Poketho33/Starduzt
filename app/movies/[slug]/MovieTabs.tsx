'use client';

import React, { useState, useRef, useEffect } from "react";
import type { MovieById } from "./page";

import AboutMovie from "./AboutMovie";
import Availability from "./Availability";
import Credits from "./Credits";

// all available tabs
type TabKey = "about" | "availability" | "credits" | "more_like_this";

type MovieTabsProps = {
    movie: MovieById;
};

export default function MovieTabs({ movie }: MovieTabsProps) {
    const accentColor = movie.colors.vibrant;

    const [activeTab, setActiveTab] = useState<TabKey>("about");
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
                    ref={tabRefs.more_like_this}
                    onClick={() => setActiveTab("more_like_this")}
                    onMouseEnter={() => setHoverTab("more_like_this")}
                    onMouseLeave={() => setHoverTab(null)}
                    className={`pb-2 px-3 font-medium ${activeTab === "more_like_this" ? "text-white" : "text-gray-400"
                        }`}
                >
                    More like this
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
                    <AboutMovie movie={movie}/>
                }

                {activeTab === "availability" &&
                    <Availability movie={movie}/>
                }
                {activeTab === "credits" &&
                    <Credits movieId={movie.id} />
                }

                {activeTab === "more_like_this" &&
                    <p>More like more_like_this content here...</p>
                }
            </div>
        </div>
    );
}