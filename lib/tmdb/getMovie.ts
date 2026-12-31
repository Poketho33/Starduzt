import 'server-only'

import { cacheLife } from "next/cache";
import { SearchByUrl } from "./search";
import { Collection, Credits, Movie, MovieByIdPartial, MovieLogo, TMDBVideo } from '../types/movie';
import { ProviderItem } from '../types/availability';

// test suspense and cache, remove later
// export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));


type TmdbMovieSearchResponse = {
  results: MovieByIdPartial[];
};

export async function searchMovieByName({ title, year } : { title: string; year?: string | null }){
  "use cache";
  cacheLife("hours");
  
  const params = new URLSearchParams({
    query: title.trim(),
    include_adult: "false",
  });

  if (year?.trim()) {
    params.set("primary_release_year", year.trim());
  }

  const url = `https://api.themoviedb.org/3/search/movie?${params.toString()}`;
  return await SearchByUrl<TmdbMovieSearchResponse>({ tmdbUrl: url });
}

export async function getMovieDetails({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  // console.log("CACHE MISS:", tmdbId);
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}?include_adult=false`;
  return await SearchByUrl<MovieByIdPartial>({ tmdbUrl: url });
}

export async function getMovieCredits({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/credits?include_adult=false`;
  return await SearchByUrl<Credits>({ tmdbUrl: url });
}

type TmdbImagesResponse = {
  logos: MovieLogo[];
};

export async function getMovieLogo({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/images?include_adult=false`;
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

type TmdbVideosResponse = {
  results: TMDBVideo[];
};

// maybe filter out shorts when yt API gives the opportunity; rn, the shorts are quite annoying for some movies (there are just so many)
export async function getMovieVideos({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");

  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/videos?include_adult=false`;
  const data = await SearchByUrl<TmdbVideosResponse>({ tmdbUrl: url });

  return (data.results ?? []).filter(
    (v) => v.site === "YouTube"
  );
}

export async function getMovieCollection({ collectionId } : { collectionId: number }){
  "use cache";
  cacheLife("days");
  const url = `https://api.themoviedb.org/3/collection/${encodeURIComponent(collectionId)}?include_adult=false`;
  return await SearchByUrl<Collection>({ tmdbUrl: url });
}


type CountryAvailability = {
  link: string;
  flatrate?: ProviderItem[];
};

export type TmdbAvailabilityResponse = {
  results: Record<string, CountryAvailability>;
};

export async function getMovieAvailability({ tmdbId } : { tmdbId: number }){
  "use cache";
  cacheLife("days");
  const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/watch/providers?include_adult=false`;
  return await SearchByUrl<TmdbAvailabilityResponse>({ tmdbUrl: url });
}


