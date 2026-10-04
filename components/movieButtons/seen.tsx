'use client';

import { useEffect, useState, useRef } from 'react';
import { useLongPress, LongPressEventType } from "use-long-press";

import { gsap } from "@/lib/gsap";
import type { AnimState } from "@/lib/types/movieButtons";

import { CornerCounter } from "@/components/counterSVG";

// seen paths
const SEEN_PATH_CLOSED = `
M1.07 7.95C1.8 7.64 2.64 7.98 2.95 8.71L1.63 9.27C2.95 8.71 2.95 8.71 2.95 8.71L2.95 8.71C2.95 8.71 2.95 8.71 2.95 8.71L2.96 8.72C2.96 8.73 2.97 8.75 2.99 8.78C3.02 8.85 3.06 8.94 3.12 9.06C3.25 9.31 3.44 9.67 3.7 10.11C4.22 10.99 5.02 12.16 6.1 13.32C6.35 13.6 6.62 13.87 6.91 14.14C6.92 14.15 6.93 14.16 6.94 14.17C9.08 16.17 12.05 17.89 16 17.89C17.74 17.89 19.27 17.56 20.63 17.03C22.39 16.34 23.87 15.29 25.07 14.16C26.44 12.88 27.44 11.5 28.1 10.44C28.43 9.91 28.67 9.47 28.83 9.16C28.91 9 28.96 8.89 29 8.81C29.02 8.77 29.03 8.74 29.04 8.72L29.05 8.71C29.36 7.98 30.2 7.64 30.93 7.95C31.66 8.27 32 9.11 31.69 9.84L30.37 9.27C31.69 9.84 31.69 9.84 31.69 9.84L31.68 9.85L31.68 9.86L31.66 9.9C31.65 9.93 31.63 9.97 31.61 10.02C31.56 10.13 31.48 10.28 31.39 10.46C31.2 10.83 30.92 11.35 30.54 11.96C29.96 12.89 29.15 14.04 28.08 15.2L29.23 16.34C29.79 16.91 29.79 17.82 29.23 18.38C28.67 18.94 27.76 18.94 27.2 18.38L25.99 17.17C25.18 17.82 24.27 18.44 23.26 18.97L24.39 20.7C24.82 21.37 24.63 22.26 23.97 22.69C23.3 23.12 22.41 22.93 21.98 22.27L20.56 20.09C19.59 20.39 18.55 20.6 17.44 20.7V22.92C17.44 23.72 16.79 24.36 16 24.36C15.21 24.36 14.56 23.72 14.56 22.92V20.7C13.45 20.6 12.41 20.39 11.44 20.09L10.02 22.27C9.59 22.93 8.7 23.12 8.03 22.69C7.37 22.26 7.18 21.37 7.61 20.7L8.74 18.97C7.73 18.44 6.82 17.82 6.01 17.17L4.8 18.38C4.24 18.94 3.33 18.94 2.77 18.38C2.21 17.82 2.21 16.91 2.77 16.34L3.92 15.2C2.7 13.88 1.82 12.57 1.23 11.58C0.93 11.08 0.7 10.65 0.55 10.35C0.48 10.2 0.42 10.08 0.38 9.99C0.36 9.95 0.34 9.91 0.33 9.89L0.32 9.86L0.31 9.85L0.31 9.84L0.31 9.84C0.31 9.84 0.31 9.84 1.63 9.27L0.31 9.84C0 9.11 0.34 8.27 1.07 7.95Z
`;
const SEEN_PATH_OPEN = `
M0 16q0.064 0.128 0.16 0.352t0.48 0.928 0.832 1.344 1.248 1.536 1.664 1.696 2.144 1.568 2.624 1.344 3.136 0.896 3.712 0.352 3.712-0.352 3.168-0.928 2.592-1.312 2.144-1.6 1.664-1.632 1.248-1.6 0.832-1.312 0.48-0.928l0.16-0.352q-0.032-0.128-0.16-0.352t-0.48-0.896-0.832-1.344-1.248-1.568-1.664-1.664-2.144-1.568-2.624-1.344-3.136-0.896-3.712-0.352-3.712 0.352-3.168 0.896-2.592 1.344-2.144 1.568-1.664 1.664-1.248 1.568-0.832 1.344-0.48 0.928zM10.016 16q0-2.464 1.728-4.224t4.256-1.76 4.256 1.76 1.76 4.224-1.76 4.256-4.256 1.76-4.256-1.76-1.728-4.256zM12 16q0 1.664 1.184 2.848t2.816 1.152 2.816-1.152 1.184-2.848-1.184-2.816-2.816-1.184-2.816 1.184l2.816 2.816h-4z
`;

type HeaderProps = {
    isLoggedIn: boolean;

    seen: boolean;
    rewatchCount: number;

    onToggle: () => void; // toggle seen / remove rewatch in parent
    onLongPress: () => void; // add rewatch in parent
};

export default function SeenButton({ isLoggedIn, seen, rewatchCount, onToggle, onLongPress } : HeaderProps) {
    const [rewatchAnimation, setRewatchAnimation] = useState<AnimState>("idle");

    const seenPathRef = useRef<SVGPathElement | null>(null);

    useEffect(() => {
        if (!seenPathRef.current) return;

        gsap.to(seenPathRef.current, {
            duration: 0.25,
            morphSVG: seen
                ? SEEN_PATH_OPEN
                : SEEN_PATH_CLOSED,
            ease: "power2.out",
        });
    }, [seen]);

    // rewatch logic
    const longPressFired = useRef(false);

    const bind = useLongPress(
        () => {
            longPressFired.current = true;
            if (isLoggedIn && seen) {
                setRewatchAnimation("enter");
                onLongPress();
            }
        },
        {
            threshold: 450,
            detect: LongPressEventType.Pointer,
            cancelOnMovement: true,
        }
    );

    function handleOnClick() {
        if (longPressFired.current) {
            longPressFired.current = false;
            return;
        }

        if (!isLoggedIn) return;

        onToggle();
    }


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
                    Log in to set this movie as seen
                </div>
            )}
            <button 
                className="
                    relative w-[45px] h-[45px] group cursor-pointer 
                    flex justify-center items-center
                    select-none [-webkit-touch-callout:none]
                "

                {...bind()}
                onPointerDown={(e) => { longPressFired.current = false; bind().onPointerDown?.(e); }}
                onClick={handleOnClick}
                onContextMenu={(e) => e.preventDefault()}
            >
                <svg    xmlns="http://www.w3.org/2000/svg" width="45" height="45" viewBox="0 0 32 32"
                        className="group-hover:scale-[1.1] transition-scale duration-300 pointer-events-none"
                >
                    <path   ref={seenPathRef}
                            d={seen ? SEEN_PATH_CLOSED : SEEN_PATH_OPEN}
                            className="fill-foreground"
                    />
                </svg>
                {seen && 
                    <div className="absolute -bottom-2 -right-2 size-7">
                        <div 
                            className={`${rewatchAnimation === "enter" ? "animate-rewatchRotate" : "group-hover:rotate-45 group-hover:scale-105 duration-300 transition-all"}`}
                            onAnimationEnd={() => {
                                if (rewatchAnimation === "enter") {
                                    setRewatchAnimation("idle");
                                }
                            }}    
                        >
                            <CornerCounter count={rewatchCount + 1}/>
                        </div>
                        <span className={rewatchCount >= 10 ? "absolute inset-0 grid place-items-center text-sm   font-semibold" : "absolute inset-0 grid place-items-center text-md font-semibold"}>
                            {rewatchCount + 1}
                        </span>
                    </div>
                }
            </button>
        </div>
    )
}