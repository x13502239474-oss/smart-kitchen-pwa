/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        kitchen: {
          bg: '#FAF7F2',
          surface: '#FFFFFF',
          surfaceAlt: '#F3EDE3',
          border: '#E7DFD3',
          ink: '#241F1B',
          muted: '#6E645C',
          accent: '#E25822',
          accentHover: '#C84716',
          accentSoft: '#FFF0E8',
          herb: '#2F7A52',
          herbSoft: '#EAF6EF',
          amber: '#D48515',
          amberSoft: '#FEF5E6',
          darkBg: '#161412',
          darkSurface: '#211E1B',
          darkSurfaceAlt: '#2B2723',
          darkBorder: '#37322D',
          darkInk: '#F4EFE9',
          darkMuted: '#A89F95',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Noto Sans SC"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(36, 31, 27, 0.06)',
        card: '0 6px 24px rgba(36, 31, 27, 0.08)',
        elevated: '0 12px 32px rgba(36, 31, 27, 0.14)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
