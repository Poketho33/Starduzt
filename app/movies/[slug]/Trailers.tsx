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

    // Hooks must run before returns
    useEffect(() => {
        if (trailer) {
            setSelected(trailer);
        }
    }, [trailer]);

    if (isLoading) return <p>Loading trailer...</p>;
    if (error) return <p>Something went wrong.</p>;

    return (
        <div className="p-12 lg:px-16">
            <div className="h-[515px] flex flex-row justify-between">
                {!trailer && <p>No trailer found.</p>}

                {selected && (
                    <iframe
                        width="800"
                        height="515"
                        className="rounded-xl"
                        src={`https://www.youtube-nocookie.com/embed/${selected.key}?autoplay=0&playsinline=1`}
                        title={selected.name}
                        allowFullScreen
                    />
                )}

                <div className="flex gap-4 flex-col overflow-y-auto overflow-x-hidden h-full">
                    {data?.results
                        .map((video: TMDBVideo) => (
                            <Image
                                key={video.key}
                                width={250}
                                height={145}
                                title={video.name}
                                onClick={() => setSelected(video)}
                                src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                                alt={video.name}
                                className="cursor-pointer rounded-xl"
                            />
                        ))}
                </div>
            </div>
        </div>
    );
}

// 'use client'

// import { trpc } from "@/trpc/client";
// import { useState } from 'react';

// type TMDBVideo = {
//     key: string;
//     site: string;
//     type: string;
//     official: boolean;
//     name: string;
// };

// type MovieTabsProps = {
//     movieId: number;
// };

// export default function Trending({ movieId }: MovieTabsProps) {
//     const { data, isLoading, error } =
//         trpc.tmdb.getMovieTrailer.useQuery(
//             { movieId },
//             { enabled: !!movieId }
//         );

//     if (isLoading) return <p>Loading trailer...</p>;

//     if (error) return <p>Something went wrong.</p>;

//     const trailer =
//         data?.results?.find(
//             (vid: TMDBVideo) => vid.type === "Trailer" && vid.site === "YouTube" && vid.official === true
//         ) ??
//         data?.results?.find(
//             (vid: TMDBVideo) => vid.type === "Trailer" && vid.site === "YouTube"
//         );

//     return (
//         <div className="p-12 lg:px-16">
//             <div className="h-[515px] flex flex-row justify-between">
//                 {!trailer && <p>No trailer found.</p>}

//                 {trailer && (
//                     <iframe
//                         width="800"
//                         height="515"
//                         className="rounded-xl"
//                         src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=0&playsinline=1`}
//                         title="YouTube trailer"
//                         allowFullScreen
//                     />
//                 )}

//                 <div className="flex gap-4 flex-col overflow-y-auto overflow-x-hidden h-full">
//                     {data?.results?.map((video: TMDBVideo) => (
//                         <iframe
//                             key={video.key}
//                             width="250"
//                             height="145"
//                             className="rounded-xl"
//                             src={`https://www.youtube-nocookie.com/embed/${video.key}?autoplay=0&playsinline=1`}
//                             title={video.name}
//                             allowFullScreen
//                         />
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );
// }
