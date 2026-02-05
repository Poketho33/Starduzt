import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },

      // keyframes animation for favorite
      keyframes: {
        favoritePop: {
          "0%": {
            scale: "1",
          },
          "15%": {
            scale: "0",
          },
          "85%": {
            scale: "0",
          },
          "100%": {
            scale: "1",
          },
        },
        favoritePopMovieSVG: {
          "0%": {
            scale: "0",
          },
          "15%": {
            scale: "0",
          },
          "30%": {
            scale: "1",
          },
          "85%": {
            scale: "1",
          },
          "100%": {
            scale: "0",
          },
        },
      },
      animation: {
        favoritePop: "favoritePop 1200ms ease-out forwards",
        favoritePopMovieSVG: "favoritePopMovieSVG 1200ms ease-out forwards"
      },
    },
  },
  plugins: [  ],
} satisfies Config;
