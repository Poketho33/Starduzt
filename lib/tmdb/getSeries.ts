import 'server-only'

import { cacheLife } from "next/cache";
import { SearchByUrl } from "./search";
import { SeriesByIdPartial } from '../types/series';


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