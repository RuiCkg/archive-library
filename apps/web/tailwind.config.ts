import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        archive: {
          ink: '#fff8fb',
          panel: '#fffdf8',
          paper: '#4a2f35',
          velvet: '#d56f91',
          amber: '#e9a94f',
          forest: '#6cae9d',
          blush: '#ffd9e6',
          lilac: '#d9cdfb',
          mint: '#ccebdc',
          cocoa: '#4a2f35',
          rose: '#b94f75',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
