/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./App.tsx",
    "./index.tsx"
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#050505',
        charcoal: '#1a1a1a',
        stone: '#8c8c8c',
        silver: '#e5e5e5',
        offwhite: '#f9f9f9',
        gold: '#B8860B',
        'gold-ink': '#805d08',
        'stone-ink': '#686868',
      },
      fontFamily: {
        sans: ['Inter', 'Inter Fallback', 'sans-serif'],
        serif: ['Playfair Display', 'serif'], 
      },
      animation: {
        'scroll': 'scroll 30s linear infinite',
        'scroll-y': 'scrollY 20s linear infinite',
        'fade-in': 'fadeIn 1s ease-out forwards',
      },
      keyframes: {
        scroll: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        scrollY: {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-50%)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
