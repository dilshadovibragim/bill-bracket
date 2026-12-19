/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#0d1117',
          panel: '#161b22',
          card: '#21262d',
          border: '#30363d',
        },
        ink: {
          primary: '#c9d1d9',
          muted: '#8b949e',
          faint: '#6e7681',
        },
        brand: {
          DEFAULT: '#2ea043',
          hover: '#3fb950',
          soft: 'rgba(46,160,67,0.12)',
        },
        forfeit: {
          DEFAULT: '#f85149',
          soft: 'rgba(248,81,73,0.12)',
        },
        gold: {
          DEFAULT: '#d29922',
          soft: 'rgba(210,153,34,0.12)',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 0 rgba(0,0,0,0.4), 0 4px 12px -4px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
}
