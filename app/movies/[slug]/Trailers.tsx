'use client'

import Image from "next/image";
import { useEffect, useState } from "react";
import type { MovieById, TMDBVideo } from "@/lib/types/movie";

type MovieTabsProps = {
    movie: MovieById;
};

export default function Trending({ movie }: MovieTabsProps) {
    const trailer =
        movie.videos.find(
            (vid: TMDBVideo) =>
                vid.type === "Trailer" &&
                vid.site === "YouTube" &&
                vid.official === true
        ) ??
        movie.videos.find(
            (vid: TMDBVideo) =>
                vid.type === "Trailer" &&
                vid.site === "YouTube"
        );

    const [selected, setSelected] = useState<TMDBVideo | null>(null);

    useEffect(() => {
        if (trailer) {
            setSelected(trailer);
        }
    }, [trailer]);

    return (
        <div className="p-12 lg:px-16">
            <div className="h-[586px] flex flex-row items-center justify-center space-x-16">
                {!trailer && <p>No trailer found.</p>}

                {selected && (
                    <div className="">
                        <iframe
                            // 16:9
                            width="1000"
                            height="563"
                            className="rounded-xl"
                            src={`https://www.youtube-nocookie.com/embed/${selected.key}?autoplay=0&playsinline=1`}
                            title={selected.name}
                            allowFullScreen
                        />
                        <h2 className="font-bold text-xl mt-1 max-w-[700px] line-clamp-1">{selected.name}</h2>
                    </div>
                )}

                <div className="flex gap-4 flex-col overflow-y-auto overflow-x-hidden h-full custom-scrollbar pr-2">
                    {movie.videos
                        .map((video: TMDBVideo) => (
                            <div className="max-w-[275px]" key={video.key}>
                                <Image
                                    width={275}
                                    height={145}
                                    title={video.name}
                                    onClick={() => setSelected(video)}
                                    src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                                    alt={video.name}
                                    className={video === selected ? "cursor-pointer rounded-xl border-4 border-white" : "cursor-pointer rounded-xl"}
                                />
                                <p className="text-sm mt-1 font-semibold line-clamp-2">{video.name}</p>
                            </div>
                        ))}
                </div>
            </div>
        </div>
    );
}
