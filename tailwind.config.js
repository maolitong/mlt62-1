/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
      colors: {
        mall: {
          bg: '#0A1222',
          panel: '#0F1B30',
          border: '#1E3356',
          accent: '#4ECDC4',
          warn: '#FFD23F',
          hot: '#FF6B35',
        },
      },
      animation: {
        'pulse-slow': 'pulse-slow 3.2s ease-in-out infinite',
        'flow': 'flow 2.4s linear infinite',
      },
      keyframes: {
        'pulse-slow': {
          '0%, 100%': { opacity: 0.85 },
          '50%': { opacity: 1 },
        },
        'flow': {
          '0%': { strokeDashoffset: 100 },
          '100%': { strokeDashoffset: 0 },
        },
      },
    },
  },
  plugins: [],
};
