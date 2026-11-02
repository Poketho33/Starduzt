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
            {!trailer && <p>No trailer found.</p>}

            {selected && (
                <div className="grid grid-cols-[1fr_150px] md:grid-cols-[1fr_150px] lg:grid-cols-[1fr_225px] xl:grid-cols-[1fr_300px] gap-x-8 lg:gap-x-16">
                    <div className="aspect-video w-full min-w-0">
                        <iframe
                            className="h-full w-full rounded-xl"
                            src={`https://www.youtube-nocookie.com/embed/${selected.key}?autoplay=0&playsinline=1`}
                            title={selected.name}
                            allowFullScreen
                        />
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex flex-col gap-2 lg:gap-4 overflow-y-auto">
                            {movie.videos.map((video: TMDBVideo) => (
                                <div key={video.key} className="shrink-0">
                                    <div className="w-[150px] md:w-[150px] lg:w-[225px] xl:w-[300px] aspect-video relative">
                                        <Image
                                            fill
                                            sizes="300px"
                                            title={video.name}
                                            onClick={() => setSelected(video)}
                                            src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                                            alt={video.name}
                                            className={
                                                video === selected
                                                    ? "cursor-pointer rounded-xl border-4 border-white"
                                                    : "cursor-pointer rounded-xl"
                                            }
                                            unoptimized
                                        />
                                    </div>
                                    <p className="mt-1 line-clamp-2 text-sm font-semibold">{video.name}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <h2 className="mt-1 line-clamp-1 text-xl font-bold">{selected.name}</h2>
                </div>
            )}
        </div>
    );
}
