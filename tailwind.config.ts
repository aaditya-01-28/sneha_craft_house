import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF6F0",
        cream: "#F3EDE4",
        sand: "#E9E0D4",
        linen: "#E4DBD0",
        terracotta: {
          DEFAULT: "#B86B4B",
          dark: "#9A5438",
          soft: "#F2E2DA",
        },
        sage: {
          DEFAULT: "#6E8068",
          dark: "#54654F",
          soft: "#E7ECE5",
        },
        espresso: {
          DEFAULT: "#2C2420",
          light: "#463B35",
        },
        taupe: "#6B5F58",
        blush: "#D9A894",
        danger: "#A63A3A",
        warning: "#9C6B21",
        success: "#436B4B",
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
        btn: "8px",
      },
      boxShadow: {
        soft: "0 2px 12px rgba(44, 36, 32, 0.06)",
        hover: "0 8px 24px rgba(44, 36, 32, 0.09)",
      },
    },
  },
  plugins: [],
};

export default config;
