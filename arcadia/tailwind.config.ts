import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-cormorant)', 'Georgia', 'serif'],
        mono: ['var(--font-space-mono)', 'monospace'],
        sans: ['var(--font-syne)', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#0a0a0f',
        paper: '#f5f0e8',
        cream: '#ede8dc',
        blueprint: '#1a2744',
        grid: '#1e3166',
        gold: {
          DEFAULT: '#c8a96e',
          light: '#e8c98e',
          dark: '#a88040',
        },
        slate: {
          DEFAULT: '#6b7fa8',
          light: '#a8b4cc',
        },
        chalk: '#faf8f4',
        accent: '#e85d3a',
      },
      backgroundImage: {
        'blueprint-grid': `
          linear-gradient(rgba(30,49,102,0.15) 1px, transparent 1px),
          linear-gradient(90deg, rgba(30,49,102,0.15) 1px, transparent 1px)
        `,
      },
      backgroundSize: {
        'grid-40': '40px 40px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-up': 'fadeUp 0.6s ease forwards',
        'spin-slow': 'spin 4s linear infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
