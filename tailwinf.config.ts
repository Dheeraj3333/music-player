import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: ["class","dark"],
//   darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0A0A0F",
        surface: "#13111E",
        surface2: "#1C1929",
        surface3: "#252237",
        accent: "#7C3AED",
        accent2: "#9D5CFF",
        "accent-soft": "rgba(124,58,237,0.15)",
        primary: {
          DEFAULT: "#7C3AED",
          foreground: "#FFFFFF",
        },
        border: "rgba(255,255,255,0.07)",
        text: {
          DEFAULT: "#F0EDFF",
          muted: "#A89FBF",
          subtle: "#6B6080",
        },
      },
      fontFamily: {
        mono: ["'Courier New'", "monospace"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        barAnim: {
          from: { height: "3px" },
          to: { height: "14px" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "bar-1": "barAnim 0.6s ease-in-out infinite alternate",
        "bar-2": "barAnim 0.6s ease-in-out 0.2s infinite alternate",
        "bar-3": "barAnim 0.6s ease-in-out 0.4s infinite alternate",
        "fade-in": "fade-in 0.15s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;