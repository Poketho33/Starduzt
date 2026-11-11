import 'server-only';

import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { TRPCError } from "@trpc/server";
import { trpc } from "@/trpc/server";
import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';

import MovieTabs from '@/components/common/MovieTabs';
import Hero from '@/components/common/Hero';

import type { Genre, MovieById } from '@/lib/types/movie';

type paramsType = Promise<{ slug: string }>;

function formatRuntime(minutes?: number) {
    if (!minutes || minutes <= 0) return null;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m.toString().padStart(2, "0")}`;
}

const getMovie = cache(async (id: number) => {
    try {
        return (await trpc.tmdb.searchMovieById({ query: id })) as MovieById;
    } catch (e) {
        if (e instanceof TRPCError && (e.code === "NOT_FOUND" || e.code === "BAD_REQUEST")) notFound();
        throw e;
    }
});

export default async function MoviePage({
    params,
}: {
    params: paramsType;
}) {
    const { slug } = await params;
    const parts = slug?.split("-") ?? [];
    const id = Number(parts[parts.length - 1]);
    if (isNaN(id)) notFound();

    const movie = await getMovie(id);

    const correctSlug = slugifyMovie(movie.title, movie.id);
    if (slug !== correctSlug) {
        redirect(`/movies/${correctSlug}`);
    }

    return (
        <div className="relative">
            <Hero movie={movie} />
            <MovieTabs movie={movie} />
        </div>
    );
}
