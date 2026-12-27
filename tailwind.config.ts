import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          50: '#fdfaf3',
          100: '#f8f1e1',
          200: '#efe1c2',
          300: '#e2cb9a',
          400: '#d3b06f',
          500: '#c5984b',
          600: '#aa7c38',
          700: '#88602d',
          800: '#6f4e29',
          900: '#5c4124',
        },
        olive: {
          50: '#f4f7f1',
          100: '#e4ecdc',
          500: '#5b7a44',
          600: '#476134',
          700: '#384d2a',
        },
        serene: {
          50: '#f0f4ff',
          100: '#e0e9ff',
          500: '#3b5bdb',
          600: '#2f49b5',
          700: '#243a91',
          900: '#0f172a',
          950: '#090e1a',
        },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
