"use client";

import { useMemo } from "react";

type Tile = {
  id: number;
  height: number;
};


const pianoTiles = [true, false, true, false, false, true, false, true, false, true, false, false];

export default function MadeBy(){
    const count = 46;

    const tiles = useMemo<Tile[]>(() => {
        return Array.from({ length: count }, (_, i) => {
        const seed1 = Math.sin(i * 19);
        const r1 = seed1 - Math.floor(seed1);

        // const even = i % 2 == 0;
        const even = !pianoTiles[i % 12];
        const heightAddition = even ? 150 + r1 * 40 : 80;

        return {
            id: i,
            height: heightAddition,
        };
        });
    }, [count]);

    return (
        <div className="flex items-start gap-1 pb-10 w-full origin-top scale-y-60 sm:scale-y-80 md:scale-y-100 overflow-hidden">
            {tiles.map((_, index) => (
                <div key={index} className="relative w-1/18 sm:w-1/25 md:w-1/35 lg:w-1/40 xl:w-1/50 shrink-0">
                    {index + 1 < tiles.length &&
                        <div className="flex items-start w-full">
                            <span
                                style={
                                    {
                                        height: `${tiles[index].height}px`,
                                    } as React.CSSProperties
                                }
                                className="bg-white w-1/2"
                            />
                            
                            <span
                                style={
                                    {
                                        height: `${tiles[index + 1].height}px`,
                                    } as React.CSSProperties
                                }
                                className="bg-white w-1/2"
                            />
                        </div>
                    }                    
                </div>

            ))}
        </div>
    )
}