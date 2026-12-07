/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#FBF9F5',
        surface: '#FFFFFF',
        'surface-subtle': '#F8F9FA',
        obsidian: '#191C1E',
        steel: {
          DEFAULT: '#2B5F8C',
          dark: '#1A3C59',
          light: '#EBF2F8',
          border: '#D8E2EC'
        },
        borderline: '#E0E2EC',
        whatsapp: {
          DEFAULT: '#25D366',
          dark: '#1EBE5D'
        }
      },
      fontFamily: {
        sans: ['"Inter"', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        mono: ['"Space Mono"', 'monospace']
      }
    },
  },
  plugins: [],
}
