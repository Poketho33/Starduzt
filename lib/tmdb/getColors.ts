import "server-only";

import { cacheLife } from "next/cache";
import { Vibrant } from "node-vibrant/node";
import Color from "color";

const FALLBACK = {
  vibrant: "rgb(26, 73, 107)",
  darkMuted: "rgb(77, 54, 43)",
};

function limitBrightness(input: string, maxLuminosity = 0.1) {
  let c = Color(input);

  // optional: soften only very saturated colors, leave muted ones alone
  if (c.saturationl() > 40) c = c.saturationl(40);

  for (let i = 0; i < 20 && c.luminosity() > maxLuminosity; i++) {
    c = c.darken(0.08);
  }
  return c;
}

export async function getMovieColors(backdropPath: string | null) {
  "use cache";
  cacheLife("max");
  if (!backdropPath) return FALLBACK;

  try {
    const res = await fetch(`https://image.tmdb.org/t/p/w780${backdropPath}`);
    if (!res.ok) throw new Error("image fetch failed");

    const palette = await Vibrant.from(Buffer.from(await res.arrayBuffer())).getPalette();
    
    return {
      vibrant: limitBrightness(palette.Vibrant?.hex || "rgb(54, 119, 165)", 0.1).string(),
      darkMuted: limitBrightness(palette.DarkMuted?.hex || "rgb(123, 47, 11)", 0.05).string(),
    };
  } catch {
    return FALLBACK;
  }
}