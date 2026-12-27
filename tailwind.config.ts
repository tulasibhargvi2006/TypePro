import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        pastel: {
          bg: "#F7F4FF",
          card: "#FFFFFF",
          lavender: "#E9DDFF",
          purple: "#8B5CF6",
          pink: "#FFDCF1",
          sky: "#BDEBFF",
          ink: "#211B45",
          mint: "#34D399",
          coral: "#FB7185",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-fredoka)", "var(--font-plus-jakarta)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        soft: "0 14px 38px -12px rgba(139, 92, 246, 0.16), 0 4px 14px -4px rgba(33, 27, 69, 0.05)",
        card: "0 10px 30px -10px rgba(139, 92, 246, 0.14), 0 2px 8px -2px rgba(33, 27, 69, 0.04)",
        glow: "0 10px 28px -6px rgba(139, 92, 246, 0.45)",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(2deg)" },
        },
        floatGentle: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.45", transform: "scale(0.9)" },
          "50%": { opacity: "1", transform: "scale(1.15)" },
        },
        popIn: {
          "0%": { opacity: "0", transform: "scale(0.92) translateY(8px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
      },
      animation: {
        "float-slow": "floatSlow 5s ease-in-out infinite",
        "float-gentle": "floatGentle 3.6s ease-in-out infinite",
        twinkle: "twinkle 2.8s ease-in-out infinite",
        "pop-in": "popIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards",
      },
    },
  },
  plugins: [],
};

export default config;
