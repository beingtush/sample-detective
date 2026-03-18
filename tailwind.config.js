/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#0a0a0a",
        surface: "#141414",
        surfaceElevated: "#1e1e1e",
        border: "#2a2a2a",
        primary: "#f5a623",
        primaryDark: "#c47d0e",
        accent: "#7c3aed",
        textPrimary: "#ffffff",
        textSecondary: "#a0a0a0",
        textMuted: "#606060",
        success: "#22c55e",
        error: "#ef4444",
        warning: "#f59e0b",
      },
      fontFamily: {
        sans: ["DMSans_400Regular", "System"],
        sansMedium: ["DMSans_500Medium", "System"],
        sansBold: ["DMSans_700Bold", "System"],
        mono: ["JetBrainsMono_400Regular", "Courier"],
      },
    },
  },
  plugins: [],
};
