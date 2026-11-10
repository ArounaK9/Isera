/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        black: '#060608',
        dark: { DEFAULT: '#0d0d12', 2: '#12121a', 3: '#1a1a26' },
        card: '#16161f',
        neon: { DEFAULT: '#4f8ef7', 2: '#7c5cfc' },
        gold: '#c9a84c',
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
    }
  },
  plugins: [],
}
