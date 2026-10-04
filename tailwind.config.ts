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
        secondary: "var(--secondary)",
        tertiary: "var(--tertiary)",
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
          "35%": {
            scale: "1",
          },
          "80%": {
            scale: "1",
          },
          "100%": {
            scale: "0",
          },
        },

        favoritePopStar_1: {
          "0%": {
            scale: "0",
            rotate: "0deg",
          },
          "15%": {
            scale: "0",
            rotate: "0deg",
          },
          "30%": {
            scale: "1",
          },
          "55%": {
            scale: "1",
          },
          "70%": {
            scale: "0",
            rotate: "60deg",
          },
          "100%": {
            scale: "0",
            rotate: "60deg",
          },
        },
        favoritePopStar_2: {
          "0%": {
            scale: "0",
            rotate: "0deg",
          },
          "30%": {
            scale: "0",
            rotate: "0deg",
          },
          "45%": {
            scale: "1",
          },
          "70%": {
            scale: "1",
          },
          "85%": {
            scale: "0",
            rotate: "-60deg",
          },
          "100%": {
            scale: "0",
            rotate: "-60deg",
          },
        },
        favoritePopStar_3: {
          "0%": {
            scale: "0",
            rotate: "0deg",
          },
          "30%": {
            scale: "0",
            rotate: "0deg",
          },
          "45%": {
            scale: "1",
          },
          "70%": {
            scale: "1",
          },
          "85%": {
            scale: "0",
            rotate: "60deg",
          },
          "100%": {
            scale: "0",
            rotate: "60deg",
          },
        },
        favoritePopStar_4: {
          "0%": {
            scale: "0",
            rotate: "0deg",
          },
          "45%": {
            scale: "0",
            rotate: "0deg",
          },
          "60%": {
            scale: "1",
          },
          "85%": {
            scale: "1",
          },
          "100%": {
            scale: "0",
            rotate: "-60deg",
          },
        },

        rewatchRotate: {
          "0%": {
            rotate: "45deg",
            scale: "1.05",
          },
          // "25%": {
          //   rotate: "135deg",
          // },
          "50%": {
            scale: "1.4",
          },
          // "75%": {
          //   rotate: "315deg",
          // },
          "100%": {
            rotate: "360deg",
            scale: "1",
          },          
        }
      },
      animation: {
        // favorite animation
        favoritePop: "favoritePop 900ms ease-out forwards",
        favoritePopMovieSVG: "favoritePopMovieSVG 900ms ease-out forwards",
        // stars - favorite animation 
        favoritePopStar_1: "favoritePopStar_1 900ms ease-out forwards",
        favoritePopStar_2: "favoritePopStar_2 900ms ease-out forwards",
        favoritePopStar_3: "favoritePopStar_3 900ms ease-out forwards",
        favoritePopStar_4: "favoritePopStar_4 900ms ease-out forwards",

        // rewatch animation
        rewatchRotate: "rewatchRotate 700ms ease-out forwards",
      },
    },
  },
  plugins: [  ],
} satisfies Config;
