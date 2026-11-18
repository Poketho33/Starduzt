import 'server-only'

import { cacheLife } from "next/cache";
import { SearchByUrl } from "./search";
import { MovieLogo } from '../types/movie';

export async function getMovieDetails({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  console.log("CACHE MISS:", tmdbId);
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}?include_adult=false`;
  return SearchByUrl({ tmdbUrl: url });
}

export async function getMovieCredits({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  console.log("CACHE MISS:", tmdbId);
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/credits?include_adult=false`;
  return SearchByUrl({ tmdbUrl: url });
}

export async function getMovieLogo({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  console.log("CACHE MISS:", tmdbId);
  
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/images?include_adult=false`;
  const imgs = await SearchByUrl({ tmdbUrl: url });

  const logos: MovieLogo[] = imgs.logos ?? [];
  const logo =
    logos
      .filter((l) => l.iso_639_1 === "en")
      .sort((a, b) => b.vote_average - a.vote_average)[0] ?? logos[0];

  if(!logo) return null;
  return {
    file_path: logo.file_path,
    aspect_ratio: logo.aspect_ratio,
  };
}

export async function getMovieVideos({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  console.log("CACHE MISS:", tmdbId);
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/videos?include_adult=false`;
  return SearchByUrl({ tmdbUrl: url });
}