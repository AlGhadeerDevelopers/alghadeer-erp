import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: { obsidian: "#090B0E", alabaster: "#F6F8FA", emeraldBrand: "#10B981", goldBrand: "#D4A853" },
    },
  },
  plugins: [],
};
export default config;
