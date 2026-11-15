/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('nativewind/preset')],
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Dialora / Redialora Signature Brand Palette
        brand: {
          primary: '#eb2a2d', // Signature Crimson Red
          primarySoft: 'rgba(235, 42, 45, 0.14)',
          secondary: '#357ef0', // Signature Electric Blue
          secondarySoft: 'rgba(53, 126, 240, 0.14)',
          dark: '#090D16', // Signature Deep Obsidian
        },
        // Seal & OrbiScreen Style Dark Surfaces
        dark: {
          bg: '#090D16', // Main Canvas
          surface: '#101624', // Drawer / BottomBar / Header Surface
          card: '#151D2E', // Tactile Bento Card Surface
          elevated: '#1C263B', // Pressed / Hover / Inner Pill Surface
          border: '#222E46', // Subtle Hairline Border
          textPrimary: '#F8FAFC',
          textSecondary: '#94A3B8',
          textMuted: '#64748B',
        },
        // Seal & OrbiScreen Style Light Surfaces
        light: {
          bg: '#F4F7FB', // Soft Tonal Canvas
          surface: '#FFFFFF', // Pure Surface
          card: '#EDF2F9', // Soft Bento Card
          elevated: '#E2E8F4', // Inner Pill Surface
          border: '#D8E1EE', // Crisp Border
          textPrimary: '#090D16',
          textSecondary: '#475569',
          textMuted: '#94A3B8',
        },
      },
      borderRadius: {
        // Seal / OrbiScreen Super-Rounded Geometry
        xl: '16px',
        '2xl': '22px',
        '3xl': '28px',
        '4xl': '36px',
        pill: '9999px',
      },
    },
  },
  plugins: [],
};
