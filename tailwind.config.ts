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
        imperial: {
          bg: "#0e0e11",
          surface: "#15151a",
          panel: "#1a1a21",
          elevated: "#202029",
          border: "#2c2c38",
          "border-light": "#3a3a48",
          red: "#c81e2b",
          "red-hover": "#df2533",
          "red-dark": "#7f121a",
          crimson: "#520d13",
          gold: "#c9a24b",
          text: "#f5f5f7",
          muted: "#a0a0b0",
          dim: "#6f6f82",
        },
        discord: {
          bg: "#313338",
          embed: "#2b2d31",
          text: "#dbdee1",
          muted: "#949ba4",
          link: "#00a8fc",
          blurple: "#5865f2",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Cinzel", "Georgia", "serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        imperial: "0 1px 0 rgba(255,255,255,0.03) inset, 0 10px 30px rgba(0,0,0,0.45)",
        "imperial-red": "0 0 0 1px rgba(200,30,43,0.35), 0 8px 24px rgba(127,18,26,0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
