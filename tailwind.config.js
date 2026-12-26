/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f8f5ff',
          100: '#efe7ff',
          200: '#e4d5ff',
          300: '#cdb0ff',
          400: '#b07dff',
          500: '#8f4dff',
          600: '#7d33f2',
          700: '#692ed0',
          800: '#5624a9',
          900: '#471f87',
        },
        ink: '#111111',
        mist: '#f5f3ef',
        stone: '#8b8b8b',
      },
      fontFamily: {
        sans: ['System'],
        display: ['System'],
      },
    },
  },
  plugins: [],
};
