import "server-only";

import { cacheLife } from "next/cache";
import { Vibrant } from "node-vibrant/node";
import Color from "color";

const FALLBACK = {
  vibrant: "rgb(221, 192, 120)",
  darkMuted: "rgb(77, 54, 43)",
};

export async function getMovieColors(backdropPath: string | null) {
  "use cache";
  cacheLife("max");
  if (!backdropPath) return FALLBACK;

  try {
    const res = await fetch(`https://image.tmdb.org/t/p/w780${backdropPath}`);
    if (!res.ok) throw new Error("image fetch failed");

    const palette = await Vibrant.from(Buffer.from(await res.arrayBuffer())).getPalette();
    
    return {
      vibrant: Color(palette.Vibrant?.hex || "rgb(222, 184, 88)").darken(0.2).desaturate(0.6).string(),
      darkMuted: Color(palette.DarkMuted?.hex || "rgb(123, 47, 11)").desaturate(0.4).string(),
    };
  } catch {
    return FALLBACK;
  }
}