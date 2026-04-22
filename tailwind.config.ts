import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'meta-dark': '#00164F',
        'meta-blue': '#006FFF',
        'meta-lime': '#C2DF3B',
        'meta-light': '#e6f0ff',
        'meta-surface': '#f4f6fb',
      },
      fontFamily: {
        sans: ['Noto Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
export default config
