import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        "blanc-casse": "#FFFEF0",
        "rose-corail": "#FF8B8B",
        "vert-palmier": "#2D5F3F",
        "beige-clair": "#F8F8F3",
        dore: "#D4AF37",
        "texte-principal": "#333333",
        "texte-secondaire": "#666666",
        "texte-tertiaire": "#999999",
        "border-light": "#E5E5DC",
        "border-medium": "#D4D4CC",
        // Flip board
        "board-bg": "#1a1a1a",
        "board-border": "#333333",
        "board-dim": "#aaaaaa",
      },
      fontFamily: {
        sans: ["Inter", "SF Pro", "system-ui", "sans-serif"],
        script: ["Dancing Script", "cursive"],
        mono: ["JetBrains Mono", "monospace"],
      },
      fontSize: {
        "2xs": "10px",
        "3xs": "10px",
      },
      boxShadow: {
        corail: "0 4px 12px rgba(255,139,139,0.3)",
      },
      borderRadius: {
        "2xl": "14px",
      },
    },
  },
  plugins: [],
};

export default config;
