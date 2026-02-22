'use client'

import { trpc } from "@/trpc/client";
import Image from "next/image";
import { useEffect, useState } from "react";

type TMDBVideo = {
    key: string;
    site: string;
    type: string;
    official: boolean;
    name: string;
};

type MovieTabsProps = {
    movieId: number;
};

export default function Trending({ movieId }: MovieTabsProps) {
    const { data, isLoading, error } =
        trpc.tmdb.getMovieTrailer.useQuery(
            { movieId },
            { enabled: !!movieId }
        );

    const trailer =
        data?.results?.find(
            (vid: TMDBVideo) =>
                vid.type === "Trailer" &&
                vid.site === "YouTube" &&
                vid.official === true
        ) ??
        data?.results?.find(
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

    if (isLoading) return <p>Loading trailer...</p>;
    if (error) return <p>Something went wrong.</p>;

    return (
        <div className="p-12 lg:px-16">
            <div className="h-[551px] flex flex-row justify-between">
                {!trailer && <p>No trailer found.</p>}

                {selected && (
                    <div className="">
                        <iframe
                            width="800"
                            height="515"
                            className="rounded-xl"
                            src={`https://www.youtube-nocookie.com/embed/${selected.key}?autoplay=0&playsinline=1`}
                            title={selected.name}
                            allowFullScreen
                        />
                        <h2 className="font-bold text-xl mt-2">{selected.name}</h2>
                    </div>
                )}

                <div className="flex gap-4 flex-col overflow-y-auto overflow-x-hidden h-full custom-scrollbar pr-2">
                    {data?.results
                        .map((video: TMDBVideo) => (
                            <div className="max-w-[250px]" key={video.key}>
                                <Image
                                    width={250}
                                    height={145}
                                    title={video.name}
                                    onClick={() => setSelected(video)}
                                    src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                                    alt={video.name}
                                    className={video === selected ? "cursor-pointer rounded-xl border-4 border-white" : "cursor-pointer rounded-xl"}
                                />
                                <p className="text-sm font-semibold">{video.name}</p>
                            </div>
                        ))}
                </div>
            </div>
        </div>
    );
}
