import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bench: "#EEF1F4",   // lab-bench grey, page background
        ink: "#12202A",     // body text
        steel: "#1D3B5C",   // primary actions, header
        amber: "#B7791F",   // low-stock warning
        signal: "#B42318",  // errors / 409
        ok: "#1F7A4D",      // available / success
      },
      fontFamily: {
        sans: ["system-ui", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        display: ["Georgia", "Cambria", "Times New Roman", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
