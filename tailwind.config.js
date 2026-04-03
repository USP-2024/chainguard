/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Use RGB CSS variables so Tailwind opacity helpers like `bg-accent/10` work.
        bg: "rgb(var(--cg-bg-rgb) / <alpha-value>)",
        panel: "rgb(var(--cg-panel-rgb) / <alpha-value>)",
        accent: "rgb(var(--cg-accent-rgb) / <alpha-value>)",
        neon: "rgb(var(--cg-neon-rgb) / <alpha-value>)",
      },
      boxShadow: {
        // Fallback glow (kept simple; works even if theme variables change).
        glow: "0 0 40px rgba(34, 197, 94, 0.25)",
      },
    },
  },
  plugins: [],
}

