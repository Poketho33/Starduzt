'use client'

import { trpc } from "../trpc/client";
import { useState } from "react";

export default function Trending() {
    const [movieId, setMovieId] = useState<number | null>(603); // example: The Matrix

    const trailer = trpc.tmdb.getMovieTrailer.useQuery(
        { movieId: movieId! },
        { enabled: movieId !== null }
    );

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold">
                Movie Trailer
            </h1>

            {trailer.isLoading && <p>Loading trailer...</p>}

            {!trailer.data?.trailerKey && !trailer.isLoading && (
                <p>No trailer found.</p>
            )}

            {trailer.data?.trailerKey && (
                <iframe
                    width="560"
                    height="315"
                    className="mt-4 rounded-xl"
                    src={`https://www.youtube-nocookie.com/embed/${trailer.data.trailerKey}?autoplay=1&mute=1&playsinline=1`}
                    title="YouTube trailer"
                    allowFullScreen
                />
            )}
        </div>
    );
}
