import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { tva: { orange: "#D8894C", char: "#0D0B09", cream: "#EEE7DC", gold: "#B99170", olive: "#8D7562", muted: "#88796D", brown: "#211710" } },
    fontFamily: {
      // "serif" = judul; "sans" dan "mono" = semua teks lain
      serif: ["var(--font-heading)"],
      sans: ["var(--font-body)"],
      mono: ["var(--font-body)"],
    },
  } },
  plugins: [],
};
export default config;
