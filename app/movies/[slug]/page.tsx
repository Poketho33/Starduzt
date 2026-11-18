import 'server-only';

import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { TRPCError } from "@trpc/server";
import { trpc } from "@/trpc/server";
import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';

import MovieTabs from '@/components/common/MovieTabs';
import Hero from '@/components/common/Hero';

import type { MovieById, MovieByIdPartial } from '@/lib/types/movie';

type paramsType = Promise<{ slug: string }>;

const getMovie = cache(async (id: number) => {
    try {
        return (await trpc.tmdb.getMovieDetails({ query: id })) as MovieByIdPartial;
    } catch (e) {
        if (e instanceof TRPCError && (e.code === "NOT_FOUND" || e.code === "BAD_REQUEST")) notFound();
        throw e;
    }
});

export default async function MoviePage({ params, }: { params: paramsType; }) {
    const { slug } = await params;
    const parts = slug?.split("-") ?? [];
    const id = Number(parts[parts.length - 1]);
    if (isNaN(id)) notFound();

    const movieDetails = await getMovie(id);
    const correctSlug = slugifyMovie(movieDetails.title, movieDetails.id);
    if (slug !== correctSlug) {
        redirect(`/movies/${correctSlug}`);
    }

    // promises
    const movieCreditsPromise = trpc.tmdb.getCredits({ query: id });
    const movieLogoPromise = trpc.tmdb.getLogo({ query: id });
    const movieVideosPromise = trpc.tmdb.getVideos({ query: id });
    
    let movieCollectionPromise = null;
    if (movieDetails.belongs_to_collection != null) {
        movieCollectionPromise = trpc.tmdb.getCollection({ 
            query: movieDetails.belongs_to_collection.id 
        });
    }


    return (
        <div className="relative">
            <Hero movie={movieDetails} />
            <MovieTabs movieDetails={movieDetails} 
                movieCreditsPromise={movieCreditsPromise} movieLogoPromise={movieLogoPromise} 
                movieVideosPromise={movieVideosPromise} movieCollectionPromise={movieCollectionPromise}
            />
        </div>
    );
}
