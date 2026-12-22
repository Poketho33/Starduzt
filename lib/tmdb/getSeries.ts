import 'server-only'

import { cacheLife } from "next/cache";
import { SearchByUrl } from "./search";
import { SeriesByIdPartial, SeriesCredits } from '../types/series';
import { Credits, MovieLogo, TMDBVideo } from '../types/movie';


export async function searchSeriesByName({ title } : { title: string }){
  "use cache";
  cacheLife("hours");
  // console.log("CACHE MISS:", tmdbId);
  const url = `https://api.themoviedb.org/3/search/tv?query=${encodeURIComponent(title)}&include_adult=false`;
  return await SearchByUrl({ tmdbUrl: url });
}

export async function getSeriesDetails({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  // console.log("CACHE MISS:", tmdbId);
  const url = `https://api.themoviedb.org/3/tv/${encodeURIComponent(tmdbId)}?include_adult=false`;
  return await SearchByUrl({ tmdbUrl: url }) as SeriesByIdPartial;
}

export async function getSeriesLogo({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  
  const url = `https://api.themoviedb.org/3/tv/${encodeURIComponent(tmdbId)}/images?include_adult=false`;
  const imgs = await SearchByUrl({ tmdbUrl: url });

  const logos: MovieLogo[] = imgs.logos ?? [];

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
  return await SearchByUrl({ tmdbUrl: url }) as SeriesCredits;
}

export async function getSeriesVideos({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");

  const url = `https://api.themoviedb.org/3/tv/${encodeURIComponent(tmdbId)}/videos?include_adult=false`;
  const data = await SearchByUrl({ tmdbUrl: url });

  return (data.results ?? []).filter(
    (v: TMDBVideo) => v.site === "YouTube"
  );
}


export async function getSeriesAvailability({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  const url = `https://api.themoviedb.org/3/tv/${encodeURIComponent(tmdbId)}/watch/providers?include_adult=false`;
  return await SearchByUrl({ tmdbUrl: url });
}