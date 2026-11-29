'use client';

import { useEffect, useState, useRef } from 'react';

import { gsap } from "@/lib/gsap";
import type { AnimState } from "@/lib/types/movieButtons";
import { StarSVG } from '../commonSVG';

// movie paths
const MOVIE_PATH_CLOSED = `
M0.156066 19.8547L0.165274 18.6816C0.867748 9.35932 1.21268 4.78185 3.6803 2.51023C6.06091 0.318717 10.4171 0.273287 18.976 0.184028L106.673 0H110.173C119.358 0.265598 123.378 -0.0255458 125.085 1.82104C126.83 3.70915 126.158 7.8322 126.117 17.0705L126.002 43.484L125.992 97.402L125.957 98.5746C125.955 107.431 125.954 111.948 123.695 114.252C121.342 116.652 116.542 116.652 106.742 116.652H19.2503L18.0777 116.653C-0.007658 116.653 -0.00766253 116.653 0.000325454 97.402L0.00831605 42.7416L0.000328076 42.0292C0.000326779 38.2819 0.000327349 37.627 2.95532 37.5144C1.63611 37.5562 0.949926 37.6266 0.617379 37.317C0.218063 36.9454 0.328652 36.0259 0.465437 33.8513L0.156066 19.8547ZM106.673 8.98877H95.7893L111.673 27.5L115.673 27.6217L115.62 17.3026L115.555 16.4092C115.629 12.8611 115.668 10.9812 114.75 9.97322C113.715 8.83733 111.459 9.04948 106.673 8.98877ZM81.673 9.75415H61.1618L78.673 27.6217H98.173L81.673 9.75415ZM46.673 10.5197H26.5272L44.4095 27.6217L64.173 27.9501L46.673 10.5197ZM29.673 28.3651L13.673 11C11.0724 10.786 10.5934 16.9019 10.6535 19.6227L10.8531 28.3651H29.673ZM100.673 104C93.673 104 87.173 104 87.173 104H62.673H38.173C38.173 104 32.673 104 23.173 104C13.673 104 13.673 104 13.673 90C13.673 76 13.673 76 13.673 76V62C13.673 62 13.673 58 13.673 53C13.673 48 13.673 48 21.173 48C28.673 48 64.173 48 64.173 48H87.173C87.173 48 102.673 48 107.173 48C111.673 48 111.673 48 111.673 52C111.673 56 111.673 62 111.673 62V76C111.673 76 111.673 79 111.673 91.5C111.673 104 107.673 104 100.673 104Z
`;
const MOVIE_PATH_OPEN = `
M20.8849 12.8724L21.5191 11.8854C27.0907 4.37843 29.8265 0.692288 33.1258 0.0891876C36.3088 -0.492646 40.0164 1.79495 47.3007 6.28949L121.548 52.9598L124.507 54.8286C132.132 59.9578 135.686 61.8578 136.143 64.3306C136.611 66.8589 133.841 69.9859 128.874 77.7755L126.002 84.604L125.992 138.522L125.957 139.695C125.955 148.551 125.954 153.068 123.695 155.373C121.342 157.772 116.542 157.772 106.742 157.772H19.2503L18.0777 157.773C-0.00765991 157.773 -0.00765992 157.773 0.000328064 138.522L0.00831866 83.8616L0.000328064 81.0892C0.000326767 77.3419 96.5003 82.5892 100 79.5743C98.6811 79.6161 14.3329 28.8987 14.0003 28.5892C13.601 28.2175 12.3963 26.6375 13.673 24.872L20.8849 12.8724ZM116.749 60.56L107.546 54.7486L111.092 78.8812L114.409 81.1199L119.874 72.3668L120.297 71.5767C122.253 68.6161 123.29 67.0475 123.052 65.705C122.784 64.1922 120.763 63.1669 116.749 60.56ZM95.202 47.8583L77.8594 36.9063L83.1251 61.3638L99.6126 71.7758L95.202 47.8583ZM65.2002 29.8173L48.1666 19.0604L54.1547 43.0687L70.6897 53.8991L65.2002 29.8173ZM41.2979 35.8287L37.0417 12.603C34.9572 11.0335 31.2865 15.9488 29.8846 18.2814L25.3853 25.7797L41.2979 35.8287ZM100.673 145.12C93.673 145.12 87.173 145.12 87.173 145.12H62.673H38.173C38.173 145.12 32.673 145.12 23.173 145.12C13.673 145.12 13.673 145.12 13.673 131.12C13.673 117.12 13.673 117.12 13.673 117.12V103.12C13.673 103.12 13.673 99.1199 13.673 94.1199C13.673 89.1199 13.673 89.12 21.173 89.12C28.673 89.12 64.173 89.12 64.173 89.12H87.173C87.173 89.12 102.673 89.12 107.173 89.12C111.673 89.12 111.673 89.1199 111.673 93.1199C111.673 97.1199 111.673 103.12 111.673 103.12V117.12C111.673 117.12 111.673 120.12 111.673 132.62C111.673 145.12 107.673 145.12 100.673 145.12Z
`;

type HeaderProps = {
    isLoggedIn: boolean;

    favorite: boolean;
    onToggle: () => void; // toggle favorite in parent
};


export default function FavoriteButton({ isLoggedIn, favorite, onToggle } : HeaderProps) {
    const [favoriteAnimation, setFavoriteAnimation] = useState<AnimState>("idle");
    const moviePathRef = useRef<SVGPathElement | null>(null);

    useEffect(() => {
        if (favoriteAnimation !== "enter" || !moviePathRef.current) return;

        const tl = gsap.timeline({
            onComplete: () => setFavoriteAnimation("idle"),
        });

        tl
            .fromTo(
                moviePathRef.current,
                { scale: 0, transformOrigin: "50% 50%" },
                { scale: 1, duration: 0.25, ease: "back.out(2)" }
            )
            .to(moviePathRef.current, {
                duration: 0.25,
                morphSVG: MOVIE_PATH_OPEN,
                ease: "power2.out",
            })
            .to({}, { duration: 0.08 }) // small pause
            .to(moviePathRef.current, {
                duration: 0.25,
                morphSVG: MOVIE_PATH_CLOSED,
                ease: "power2.inOut",
            })
            .to(moviePathRef.current, {
                scale: 0,
                duration: 0.2,
                ease: "power2.in",
            });

        return () => {
            tl.kill();
        };
    }, [favoriteAnimation]);

    return (
        <div className="relative group">
            {!isLoggedIn && (
                <div className="pointer-events-none absolute -top-10 left-[70px] -translate-x-1/2 whitespace-nowrap rounded bg-black px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
                    Log in to favorite movie
                </div>
            )}

            <button 
                className={`size-8 md:size-11 aspect-52/55 stroke-[3px] 
                    ${favorite ? "fill-yellow-400 stroke-yellow-400 " : "fill-none stroke-foreground"}
                    hover:scale-[1.1] transition-scale duration-300 cursor-pointer
                    ${favoriteAnimation === "enter" ? "animate-favoritePop" : ""}  
                `}
                onClick={() => {
                    if (!isLoggedIn) return;
                    
                    // toggle favorite
                    onToggle();

                    if (!favorite) {
                        setFavoriteAnimation("enter");
                    }
                }}                 
            >
                <StarSVG />
            </button>


            {/* Small Stars */}
            <div className={`w-4 aspect-52/55 absolute -top-2 -left-4 fill-[#FED7AA] z-30
                ${favoriteAnimation === "enter" ? "animate-favoritePopStar_4" : "scale-0"}
            `}>
                <StarSVG />
            </div>

            <div className={`w-3 aspect-52/55 absolute -top-3 left-7 fill-[#FED7AA] z-30
                ${favoriteAnimation === "enter" ? "animate-favoritePopStar_3" : "scale-0"}
            `}>
                <StarSVG />
            </div>

            <div className={`w-3 aspect-52/55 absolute top-10 -left-4 fill-[#FED7AA] z-30
                ${favoriteAnimation === "enter" ? "animate-favoritePopStar_2" : "scale-0"}
            `}>
                <StarSVG />
            </div>

            <div className={`w-4 aspect-52/55 absolute top-11 left-7 fill-[#FED7AA] z-30
                ${favoriteAnimation === "enter" ? "animate-favoritePopStar_1" : "scale-0"}
            `}>
                <StarSVG />
            </div>


            {/* Custom movie svg */}
            <div className={`size-8 md:size-11 absolute top-0 left-0 fill-foreground rotate-[8deg] z-20
                    ${favoriteAnimation === "enter" ? "animate-favoritePopMovieSVG" : "scale-0"}
                `}
                onAnimationEnd={() => {
                    if (favoriteAnimation === "enter") {
                        setFavoriteAnimation("idle");
                    }
                }}
            >
                <svg  xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 157">
                    <path
                        fillRule="evenodd" clipRule="evenodd"
                        ref={moviePathRef}
                        d={MOVIE_PATH_CLOSED}
                    />
                </svg>
            </div>
        </div>
    )
}

