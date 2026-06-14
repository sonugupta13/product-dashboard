/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4f6fb',
          100: '#e8ecf6',
          200: '#ccd7ec',
          300: '#a0b6dc',
          400: '#6e8eca',
          500: '#4a6fa5',
          600: '#3b5998', // Premium slate-blue tone
          700: '#2f477a',
          800: '#293a62',
          900: '#253352',
          950: '#151c2f',
        },
        slate: {
          950: '#0b0f19'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
