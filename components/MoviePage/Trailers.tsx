'use client'

import { trpc } from "../../trpc/client";
// import { useState } from "react";

type MovieTabsProps = {
    movieId: number;
};

export default function Trending({ movieId }: MovieTabsProps) {
    const trailer = trpc.tmdb.getMovieTrailer.useQuery(
        { movieId: movieId! },
        { enabled: movieId !== null }
    );

    return (
        <div className="p-8">
            {/* <h1 className="text-xl font-bold">
                Movie Trailer
            </h1> */}

            {trailer.isLoading && <p>Loading trailer...</p>}

            {!trailer.data?.trailerKey && !trailer.isLoading && (
                <p>No trailer found.</p>
            )}

            {trailer.data?.trailerKey && (
                <iframe
                    width="800"
                    height="515"
                    className="my-8 rounded-xl"
                    src={`https://www.youtube-nocookie.com/embed/${trailer.data.trailerKey}?autoplay=0&mute=1&playsinline=1`}
                    title="YouTube trailer"
                    allowFullScreen
                />
            )}
        </div>
    );
}
