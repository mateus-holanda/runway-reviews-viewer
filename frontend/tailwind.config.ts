import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        runway: {
          bg: "#FFFFFF",
          card: "#F7F8FD",
          elevated: "#ECEEF8",
          border: "#E0E3F0",
          "border-light": "#C8CCE8",
          orange: "#6A7FDB",
          "orange-light": "#8595E3",
          text: "#333333",
          "text-secondary": "#65677F",
          "text-muted": "#9A9BB5",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
