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
          "29%": {
            display: "block",
          },
          "30%": {
            scale: "0",
            display: "none",
          },
          "100%": {
            scale: "1",
          },
        },
      },
      animation: {
        favoritePop: "favoritePop 600ms ease-out forwards",
      },
    },
  },
  plugins: [  ],
} satisfies Config;
