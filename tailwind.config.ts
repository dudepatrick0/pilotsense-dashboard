import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "ps-bg": "#0A0E1A",
        "ps-card": "#111827",
        "ps-card-elevated": "#1A2740",
        "ps-surface-hover": "#1E3050",
        "ps-cyan": "#00D4FF",
        "ps-teal": "#00D4AA",
        "ps-green": "#10B981",
        "ps-amber": "#F59E0B",
        "ps-red": "#EF4444",
        "ps-text": "#F9FAFB",
        "ps-text-secondary": "#9CA3AF",
        "ps-border": "rgba(255, 255, 255, 0.06)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
