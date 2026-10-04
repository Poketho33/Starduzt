'use client';

import { useEffect, useRef } from 'react';

import { gsap } from "@/lib/gsap";

// watchlist paths
const WATCHLIST_PATH_CLOSED = `
M17 6 C17 5.44772 16.5523 5 16 5 C15.4477 5 15 5.44772 15 6 V15 H6 C5.44772 15 5 15.4477 5 16 C5 16.5523 5.44772 17 6 17 H15 V26 C15 26.5523 15.4477 27 16 27 C16.5523 27 17 26.5523 17 26 V17 H26 C26.5523 17 27 16.5523 27 16 C27 15.4477 26.5523 15 26 15 H17 V6 Z
`;
const WATCHLIST_PATH_OPEN = `
M12.16,28a3,3,0,0,1-2.35-1.13L3.22,18.62a1,1,0,0,1,1.56-1.24l6.59,8.24A1,1,0,0,0,13,25.56L27.17,4.44a1,1,0,1,1,1.66,1.12L14.67,26.67A3,3,0,0,1,12.29,28Z
`;

type HeaderProps = {
    isLoggedIn: boolean;

    watchlist: boolean;
    onToggle: () => void; // toggle watchlist in parent
};

export default function WatchlistButton({ isLoggedIn, watchlist, onToggle } : HeaderProps) {
    const watchListPathRef = useRef<SVGPathElement | null>(null);

    useEffect(() => {
        if (!watchListPathRef.current) return;

        gsap.to(watchListPathRef.current, {
            duration: 0.25,
            morphSVG: watchlist
                ? WATCHLIST_PATH_OPEN
                : WATCHLIST_PATH_CLOSED,
            ease: "power2.out",
        });
    }, [watchlist]);


    return (
        <div className="relative group">
            {!isLoggedIn && (
                <div className="
                    pointer-events-none
                    absolute -top-10 left-1/2 -translate-x-1/2
                    rounded bg-black px-2 py-1
                    text-xs text-white
                    opacity-0 transition
                    group-hover:opacity-100
                    ">
                    Log in to add this movie to your watchlist
                </div>
            )}
            <svg    xmlns="http://www.w3.org/2000/svg" width="45" height="45" viewBox="0 0 32 32"
                    className={`
                        hover:scale-[1.1] transition-scale duration-300 cursor-pointer  
                    `}
                    onClick={() => {
                        if (!isLoggedIn) {
                            return;
                        }
                        
                        // toggle watchlist in parent and db
                        onToggle();
                    }}
            >
                <path   ref={watchListPathRef}
                        d={watchlist ? WATCHLIST_PATH_CLOSED : WATCHLIST_PATH_OPEN}
                        className="fill-foreground"
                />
            </svg>
        </div>
    )
}