import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Aurelius unified palette
        royal: {
          bg: "#0a0a12",
          bg2: "#0f0f1c",
          bg3: "#14121f",
          panel: "rgba(22, 20, 35, 0.72)",
          border: "rgba(201, 168, 106, 0.14)",
          gold: "#c9a86a",
          goldSoft: "#e3cd9e",
          goldDeep: "#a8884a",
          amethyst: "#9d7bd4",
          amethystSoft: "#b89ce0",
          success: "#6ecf9a",
          warning: "#d9b44a",
          danger: "#d97676",
          info: "#7ba6d9",
          text1: "#f4f0e6",
          text2: "#a7a092",
          text3: "#6b6557",
        },
        // Backwards-compat aliases for ported components
        forge: {
          bg: "#0a0a12",
          bg2: "#0f0f1c",
          panel: "rgba(22, 20, 35, 0.72)",
          border: "rgba(201, 168, 106, 0.14)",
          accent: "#c9a86a",
          accent2: "#9d7bd4",
          success: "#6ecf9a",
          warning: "#d9b44a",
          danger: "#d97676",
          text1: "#f4f0e6",
          text2: "#a7a092",
          text3: "#6b6557",
        },
      },
      fontFamily: {
        sans: ["Outfit", "system-ui", "sans-serif"],
        display: ["Cormorant Garamond", "serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      backdropBlur: { glass: "18px" },
      animation: {
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "spin-slow": "spin 9s linear infinite",
        float: "float 7s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
