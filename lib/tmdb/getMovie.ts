import 'server-only'

import { cacheLife } from "next/cache";
import { SearchByUrl } from "./search";
import { Collection, Credits, Movie, MovieByIdPartial, MovieLogo, TMDBVideo } from '../types/movie';

// test suspense and cache, remove later
// export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));


export async function searchMovieByName({ title } : { title: string }){
  "use cache";
  cacheLife("hours");
  // console.log("CACHE MISS:", tmdbId);
  const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(title)}&include_adult=false`;
  return await SearchByUrl({ tmdbUrl: url });
}

export async function getMovieDetails({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  // console.log("CACHE MISS:", tmdbId);
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}?include_adult=false`;
  return await SearchByUrl({ tmdbUrl: url }) as MovieByIdPartial;
}

export async function getMovieCredits({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/credits?include_adult=false`;
  return await SearchByUrl({ tmdbUrl: url }) as Credits;
}

export async function getMovieLogo({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/images?include_adult=false`;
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

// maybe filter out shorts when yt API gives the opportunity; rn, the shorts are quite annoying for some movies (there are just so many)
export async function getMovieVideos({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");

  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/videos?include_adult=false`;
  const data = await SearchByUrl({ tmdbUrl: url });

  return (data.results ?? []).filter(
    (v: TMDBVideo) => v.site === "YouTube"
  );
}

export async function getMovieCollection({ collectionId } : { collectionId: number }){
  "use cache";
  cacheLife("days");
  const url = `https://api.themoviedb.org/3/collection/${encodeURIComponent(collectionId)}?include_adult=false`;
  return await SearchByUrl({ tmdbUrl: url }) as Collection;
}


export async function getMovieAvailability({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/watch/providers?include_adult=false`;
  return await SearchByUrl({ tmdbUrl: url });
}


