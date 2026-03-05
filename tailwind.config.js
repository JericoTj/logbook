/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        sans: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        ink: {
          DEFAULT: "#1C2B1E",
          light: "#2E4232",
          muted: "#4A6350",
        },
        cream: {
          DEFAULT: "#F5F0E8",
          dark: "#EDE6D6",
          muted: "#D6CCBA",
        },
        amber: {
          soft: "#F59E0B",
          pale: "#FEF3C7",
        },
      },
      animation: {
        "fade-up": "fadeUp 0.3s ease forwards",
        "fade-in": "fadeIn 0.2s ease forwards",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: 0, transform: "translateY(16px)" },
          to:   { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: 0 },
          to:   { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
