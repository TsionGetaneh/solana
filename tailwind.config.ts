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
        sentinel: {
          bg: "#050811",
          card: "#0b1120",
          cardHover: "#111b33",
          border: "#1e293b",
          primary: "#10b981",
          primaryGlow: "#00ff88",
          secondary: "#8b5cf6",
          accent: "#38bdf8",
          danger: "#ef4444",
          warning: "#f59e0b",
          muted: "#94a3b8"
        }
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      }
    },
  },
  plugins: [],
};
export default config;
