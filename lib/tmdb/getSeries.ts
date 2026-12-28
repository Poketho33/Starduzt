import 'server-only'

import { cacheLife } from "next/cache";
import { SearchByUrl } from "./search";
import { SeriesByIdPartial, SeriesCredits } from '../types/series';
import { Credits, MovieLogo, TMDBVideo } from '../types/movie';
import { TmdbAvailabilityResponse } from './getMovie';


type TmdbSeriesSearchResponse = {
  results: SeriesByIdPartial[];
};

export async function searchSeriesByName({ title } : { title: string }){
  "use cache";
  cacheLife("hours");
  // console.log("CACHE MISS:", tmdbId);
  const url = `https://api.themoviedb.org/3/search/tv?query=${encodeURIComponent(title)}&include_adult=false`;
  return await SearchByUrl<TmdbSeriesSearchResponse>({ tmdbUrl: url });
}

export async function getSeriesDetails({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  // console.log("CACHE MISS:", tmdbId);
  const url = `https://api.themoviedb.org/3/tv/${encodeURIComponent(tmdbId)}?include_adult=false`;
  return await SearchByUrl<SeriesByIdPartial>({ tmdbUrl: url });
}

type TmdbImagesResponse = {
  logos: MovieLogo[];
};

export async function getSeriesLogo({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  
  const url = `https://api.themoviedb.org/3/tv/${encodeURIComponent(tmdbId)}/images?include_adult=false`;
  const imgs = await SearchByUrl<TmdbImagesResponse>({ tmdbUrl: url });

  const logos = imgs.logos ?? [];

  if(logos.length === 0) return null;

  const logo =
    logos
      .filter((l) => l.iso_639_1 === "en")
      .reduce<MovieLogo | null>(
        (best, current) =>
          !best || current.vote_average > best.vote_average ? current : best,
        null
      );

  if(!logo) return logos[0];
  
  return {
    file_path: logo.file_path,
    aspect_ratio: logo.aspect_ratio,
  };
}

export async function getSeriesCredits({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  const url = `https://api.themoviedb.org/3/tv/${encodeURIComponent(tmdbId)}/aggregate_credits?include_adult=false`;
  return await SearchByUrl<SeriesCredits>({ tmdbUrl: url });
}

type TmdbVideosResponse = {
  results: TMDBVideo[];
};

export async function getSeriesVideos({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");

  const url = `https://api.themoviedb.org/3/tv/${encodeURIComponent(tmdbId)}/videos?include_adult=false`;
  const data = await SearchByUrl<TmdbVideosResponse>({ tmdbUrl: url });

  return (data.results ?? []).filter(
    (v) => v.site === "YouTube"
  );
}


export async function getSeriesAvailability({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  const url = `https://api.themoviedb.org/3/tv/${encodeURIComponent(tmdbId)}/watch/providers?include_adult=false`;
  return await SearchByUrl<TmdbAvailabilityResponse>({ tmdbUrl: url });
}