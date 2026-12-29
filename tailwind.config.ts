import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
    './content/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // GVC design tokens — refined from the official navy & amber identity. See docs/BRAND.md
        ink: {
          DEFAULT: '#0A1B33',
          950: '#061224',
          900: '#0A1B33',
          800: '#102A4A',
          700: '#173A63',
        },
        brand: {
          DEFAULT: '#15386A',
          50: '#EEF3FA',
          100: '#D8E4F4',
          200: '#B4C9E8',
          300: '#86A6D6',
          400: '#527FBF',
          500: '#2E5FA3',
          600: '#15386A',
          700: '#102C54',
          800: '#0C2242',
          900: '#081831',
        },
        gold: {
          DEFAULT: '#C9862F',
          50: '#FCF7EE',
          100: '#F8EAD2',
          200: '#F0D3A2',
          300: '#E5B66C',
          400: '#D99A3E',
          500: '#C9862F',
          600: '#A96C22',
          700: '#85531B',
        },
        sand: {
          50: '#FAF8F4',
          100: '#F4F1EA',
          200: '#E9E3D7',
          300: '#D8CFBD',
        },
      },
      fontFamily: {
        sans: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
      letterSpacing: {
        eyebrow: '0.18em',
      },
      maxWidth: {
        page: '1320px',
        prose: '720px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(12,31,26,0.04), 0 12px 32px -12px rgba(12,31,26,0.16)',
        lift: '0 24px 64px -24px rgba(12,31,26,0.35)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        marquee: 'marquee 38s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
