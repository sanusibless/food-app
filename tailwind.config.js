/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./App.tsx", 
    "./components/**/*.{js,jsx,ts,tsx}", 
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        orange: '#FF7622',
        gray: '#646982',
        charcoal: '#32343E',
        'light-orange': '#FFE1CE',
      },
      fontFamily: {
        sen: ['Sen_400Regular'],
        'sen-bold': ['Sen_700Bold'],
        'sen-extrabold': ['Sen_800ExtraBold'],
      },
    },
  },
  plugins: [],
}
