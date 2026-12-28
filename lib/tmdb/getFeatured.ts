import 'server-only';

import { cacheLife } from "next/cache";
import { SearchByUrl } from "./search";
import type { Movie, MovieByIdPartial } from '../types/movie';
import type { Series, SeriesByIdPartial } from '../types/series';
// import { sleep } from './getMovie';

type TmdbTrendingResponse = {
  results: MovieByIdPartial[];
};

export async function getTrending(){
  "use cache";
  cacheLife("hours");
  // console.log("CACHE MISS:", "Home page - Trending");
  // await sleep(5000); // test home page loader
  
  const url = "https://api.themoviedb.org/3/trending/movie/week?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc";
  const data = await SearchByUrl<TmdbTrendingResponse>({ tmdbUrl: url });

  return {
    results: data.results.map((m: MovieByIdPartial) => ({
      tmdbId: m.id,
      imgURL: m.poster_path,
      title: m.title,
    }) as Movie),
  };
}


type TmdbTrendingSeriesResponse = {
  results: SeriesByIdPartial[];
};

export async function getTrendingSeries(){
  "use cache";
  cacheLife("hours");
  // console.log("CACHE MISS:", "Home page - Trending");
  // await sleep(5000); // test home page loader
  
  const url = "https://api.themoviedb.org/3/trending/tv/week?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc";
  const data = await SearchByUrl<TmdbTrendingSeriesResponse>({ tmdbUrl: url });

  return {
    results: data.results.map((m: SeriesByIdPartial) => ({
      tmdbId: m.id,
      imgURL: m.poster_path,
      title: m.name,
    }) as Series),
  };
}