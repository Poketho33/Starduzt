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

  if (c.saturationl() > 40) {
    c = c.saturationl(40);
  }

  if (c.luminosity() <= maxLuminosity) {
    return c;
  }

  let lo = 0;
  let hi = 1;

  for (let i = 0; i < 8; i++) {
    const mid = (lo + hi) / 2;
    const candidate = c.darken(mid);

    if (candidate.luminosity() > maxLuminosity) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return c.darken(hi);
}

export async function getMovieColors(backdropPath: string | null) {
  "use cache";
  cacheLife("max");
  if (!backdropPath) return FALLBACK;

  try {
    const res = await fetch(`https://image.tmdb.org/t/p/w300${backdropPath}`);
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