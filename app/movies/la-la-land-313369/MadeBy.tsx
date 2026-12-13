"use client";

import { useMemo } from "react";

type Tile = {
  id: number;
  height: number;
};


export default function MadeBy(){
    const count = 26;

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
        <div className="flex items-end gap-4 pt-10">
            <div className="flex items-end gap-1">
                {tiles.map((_, index) => (
                    <>
                        {index + 1 < tiles.length &&
                            <span className="flex items-end">
                                <span
                                    key={tiles[index].id}
                                    style={
                                        {
                                            height: `${tiles[index].height}px`,
                                        } as React.CSSProperties
                                    }
                                    className="bg-white w-3.5"
                                />
                                
                                <span
                                    key={tiles[index + 1].id}
                                    style={
                                        {
                                            height: `${tiles[index + 1].height}px`,
                                        } as React.CSSProperties
                                    }
                                    className="bg-white w-3.5"
                                />
                            </span>
                        }                    
                    </>

                ))

                }
            </div>

            <h2 className="text-sm font-bold">Made By: </h2>
            <div className="flex flex-wrap">
                <p className="">Poketho33</p>
            </div>
        </div>
    )
}