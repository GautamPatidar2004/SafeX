/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB', // Core Brand Blue
          hover: '#1D4ED8',
          light: '#3B82F6',
        },
        secondary: {
          DEFAULT: '#0F172A', // Card/Layout Background
          light: '#1E293B',   // Card Border/Elevated bg
          dark: '#020617',    // Body/Deep Dark background
        },
        accent: {
          DEFAULT: '#38BDF8', // Cyan Highlight
          hover: '#0EA5E9',
        },
        success: {
          DEFAULT: '#10B981', // Safe Green
          bg: 'rgba(16, 185, 129, 0.1)',
        },
        warning: {
          DEFAULT: '#F59E0B', // Suspicious Orange
          bg: 'rgba(245, 158, 11, 0.1)',
        },
        danger: {
          DEFAULT: '#EF4444', // Malicious Red
          bg: 'rgba(239, 68, 68, 0.1)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        glow: '0 0 15px rgba(37, 99, 235, 0.3)',
        accentGlow: '0 0 15px rgba(56, 189, 248, 0.2)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
