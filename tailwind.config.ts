import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Cinzel Decorative'", "serif"],
        title:   ["'Cinzel'", "serif"],
        body:    ["'Crimson Pro'", "serif"],
        mono:    ["'Share Tech Mono'", "monospace"],
      },
      colors: {
        forest: {
          bg:      "#0b0d0a",
          surface: "#131510",
          s2:      "#1c1f18",
          gold:    "#c9a535",
          amber:   "#8b5e2a",
          accent:  "#e8c96a",
          text:    "#e8dcc8",
          muted:   "#6b6355",
        },
        blood: {
          bg:      "#0d0808",
          surface: "#180f0f",
          primary: "#c44d2e",
        },
        tome: {
          bg:      "#120e08",
          surface: "#1e1810",
          primary: "#d4c5a9",
        },
      },
      boxShadow: {
        "gold-glow":  "0 0 20px rgba(201,165,53,0.35), 0 0 60px rgba(201,165,53,0.1)",
        "card-dark":  "0 8px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(201,165,53,0.08)",
        "inset-gold": "inset 0 0 0 1px rgba(201,165,53,0.2)",
      },
      animation: {
        "flicker": "flicker 3s ease-in-out infinite",
        "float":   "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
        "rise":    "rise 0.8s ease-out forwards",
      },
      keyframes: {
        flicker: {
          "0%, 100%": { opacity: "1" },
          "50%":       { opacity: "0.75" },
          "75%":       { opacity: "0.9" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        rise: {
          "0%":   { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
