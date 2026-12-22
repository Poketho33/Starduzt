import 'server-only';

import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { TRPCError } from "@trpc/server";
import { trpc } from "@/trpc/server";
import { slugifyMedia } from '@/lib/tmdb/slugifyMedia';

import MovieTabs from '@/components/common/MovieTabs';
import Hero from '@/components/common/Hero';

import type { MovieByIdPartial } from '@/lib/types/movie';
import type { Metadata } from 'next';

type Props = {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props, ): Promise<Metadata> {
    const { slug } = await params;
    const id = Number(slug.split("-").at(-1));
    if (isNaN(id)) notFound();

    const movie = await getMovie(id);

    if(!movie) notFound();

  const movie = await getMovie(id);
  const url = `/movies/${slugifyMedia(movie.title, movie.id)}`;

    return {
        title: movie.title,
        description: movie.overview?.slice(0, 155) || undefined,
        alternates: { canonical: url },
        openGraph: {
            title: movie.title,
            description: movie.overview?.slice(0, 155) || undefined,
            url,
            images: movie.backdrop_path
                ? [`https://image.tmdb.org/t/p/w780${movie.backdrop_path}`]
                : undefined,
        },
    };
}

export const getMovie = cache(async (id: number) => {
    try {
        return (await trpc.tmdb.getMovieDetails({ query: id })) as MovieByIdPartial;
    } catch (e) {
        if (e instanceof TRPCError && (e.code === "NOT_FOUND" || e.code === "BAD_REQUEST")) notFound();
        throw e;
    }
});

export default async function MoviePage({ params, }: Props) {
    const { slug } = await params;
    const id = Number(slug.split("-").at(-1));
    if (isNaN(id)) notFound();

    const movieDetails = await getMovie(id);
    const correctSlug = slugifyMedia(movieDetails.title, movieDetails.id);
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
