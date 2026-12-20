import 'server-only';

import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { TRPCError } from "@trpc/server";
import { trpc } from "@/trpc/server";
import { slugifyMovie } from '@/lib/tmdb/slugifyMovie';

import SeriesTabs from '@/components/common/series/SeriesTabs';
import Hero from '@/components/common/series/Hero';

import type { SeriesByIdPartial } from '@/lib/types/series';
import type { Metadata } from 'next';

type Props = {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props, ): Promise<Metadata> {
  const { slug } = await params;
  const id = Number(slug.split("-").at(-1));
  if (isNaN(id)) return {};

  const series = await getSeries(id);
  const url = `/series/${slugifyMovie(series.name, series.id)}`;

  return {
    title: series.name,
    description: series.overview?.slice(0, 155) || undefined,
    alternates: { canonical: url },
    openGraph: {
      title: series.name,
      description: series.overview?.slice(0, 155) || undefined,
      url,
      images: series.backdrop_path
        ? [`https://image.tmdb.org/t/p/w780${series.backdrop_path}`]
        : undefined,
    },
  };
}

export const getSeries = cache(async (id: number) => {
    try {
        return (await trpc.tmdb.getSeriesDetails({ query: id })) as SeriesByIdPartial;
    } catch (e) {
        if (e instanceof TRPCError && (e.code === "NOT_FOUND" || e.code === "BAD_REQUEST")) notFound();
        throw e;
    }
});

export default async function SeriesPage({ params, }: Props) {
    const { slug } = await params;
    const id = Number(slug.split("-").at(-1));
    if (isNaN(id)) notFound();

    const seriesDetails = await getSeries(id);
    const correctSlug = slugifyMovie(seriesDetails.name, seriesDetails.id);
    if (slug !== correctSlug) {
        redirect(`/series/${correctSlug}`);
    }

    // promises
    const movieCreditsPromise = trpc.tmdb.getSeriesCredits({ query: id });
    const movieLogoPromise = trpc.tmdb.getSeriesLogo({ query: id });
    // const movieVideosPromise = trpc.tmdb.getVideos({ query: id });


    return (
        <div className="relative">
            <Hero series={seriesDetails} />
            <SeriesTabs seriesDetails={seriesDetails} 
                movieCreditsPromise={movieCreditsPromise} movieLogoPromise={movieLogoPromise} 
                // movieVideosPromise={movieVideosPromise} movieCollectionPromise={movieCollectionPromise}
            />
        </div>
    );
}
