"use client";

import { useMemo } from "react";

type Tile = {
  id: number;
  height: number;
};


const pianoTiles = [true, true, true, false, true, true, false];

export default function MadeBy(){
    const count = 58;

    const tiles = useMemo<Tile[]>(() => {
        return Array.from({ length: count }, (_, i) => {
        const seed1 = Math.sin(i * 16);
        const r1 = seed1 - Math.floor(seed1);

        const even = i % 2;
        const heightAddition = even ? 150 + r1 * 40 : 80;

        return {
            id: i,
            height: heightAddition,
        };
        });
    }, [count]);

    return (
        <div className="flex items-end gap-4 pt-10 -scale-y-100 w-full overflow-hidden">
            <div className="flex items-end gap-1">
                {tiles.map((_, index) => (
                    <div key={index}>
                        {index + 1 < tiles.length &&
                            <div className="flex items-end">
                                <span
                                    style={
                                        {
                                            height: `${tiles[index].height}px`,
                                        } as React.CSSProperties
                                    }
                                    className="bg-white w-3.5"
                                />
                                
                                <span
                                    style={
                                        {
                                            height: `${tiles[index + 1].height}px`,
                                        } as React.CSSProperties
                                    }
                                    className="bg-white w-3.5"
                                />
                            </div>
                        }                    
                    </div>

                ))

                }
            </div>
        </div>
    )
}