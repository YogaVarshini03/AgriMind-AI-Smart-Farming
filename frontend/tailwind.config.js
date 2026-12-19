/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#123D2B',
          50: '#EEF5F1',
          100: '#D4E6DC',
          600: '#1D5C41',
          700: '#164A34',
          800: '#123D2B',
          900: '#0B271B',
          950: '#071911',
        },
        emeraldBrand: {
          DEFAULT: '#16A36A',
          light: '#22C07E',
          dark: '#0F8254',
        },
        limeBrand: {
          DEFAULT: '#B7E36A',
          soft: '#DCF3B4',
        },
        canvas: '#F5F8F3',
        charcoal: '#1B2420',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        soft: '0 8px 30px rgba(18, 61, 43, 0.06)',
        card: '0 10px 35px -5px rgba(18, 61, 43, 0.08)',
        glow: '0 0 40px rgba(22, 163, 106, 0.22)',
      },
    },
  },
  plugins: [],
}
