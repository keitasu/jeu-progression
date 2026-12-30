/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'Consolas', 'monospace'],
        retro: ['"Silkscreen"', 'Consolas', 'monospace'],
        ui: ['"Nunito"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      colors: {
        wood: {
          dark: "#4a2511",
          mid: "#7d451f",
          light: "#b8743b",
          trim: "#d89c56",
        },
        parch: {
          light: "#fbf0d4",
          mid: "#f3dfba",
          deep: "#e5c894",
          line: "#c9a66b",
        },
        ink: {
          DEFAULT: "#2d1a0d",
          soft: "#65472d",
        },
      },
    },
  },
  plugins: [],
};
