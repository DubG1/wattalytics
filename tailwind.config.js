/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#F7F0E8',
        surface: '#FDFCFA',
        primary: '#6F592D',
        ink: '#000000',
        muted: '#475569',
      },
    },
  },
  plugins: [],
};
