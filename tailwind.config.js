/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#080c14",
        surface: "#0f172a",
        "surface-card": "rgba(15, 23, 42, 0.65)",
        "surface-card-hover": "rgba(30, 41, 59, 0.8)",
        "glass-border": "rgba(255, 255, 255, 0.08)",
        "glass-border-hover": "rgba(99, 102, 241, 0.35)",
        cyan: {
          400: "#22d3ee",
          500: "#06b6d4",
          600: "#0891b2",
        },
        neon: {
          cyan: "#00f0ff",
          purple: "#bf00ff",
          emerald: "#00ff9d",
          amber: "#ffb703",
          rose: "#ff007f",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "cyber-grid": "radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 0)",
      },
      boxShadow: {
        "neon-cyan": "0 0 20px -5px rgba(0, 240, 255, 0.4)",
        "neon-purple": "0 0 20px -5px rgba(191, 0, 255, 0.4)",
        "neon-emerald": "0 0 20px -5px rgba(0, 255, 157, 0.4)",
        "glass": "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow-slow": "glow 3s ease-in-out infinite alternate",
        "float": "float 6s ease-in-out infinite",
        "spin-slow": "spin 20s linear infinite",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 15px rgba(6, 182, 212, 0.2)" },
          "100%": { boxShadow: "0 0 30px rgba(147, 51, 234, 0.5)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};
