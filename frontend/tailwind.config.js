/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Design system "Accessible & Ethical" (santé / confiance) — WCAG AAA.
      colors: {
        primary: {
          DEFAULT: '#0F766E', // teal de confiance
          50: '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0F766E',
          700: '#115E59',
          800: '#134E4A',
          900: '#0B3B38',
        },
        secondary: '#14B8A6',
        accent: {
          DEFAULT: '#0369A1', // bleu professionnel (CTA)
          600: '#0369A1',
          700: '#075985',
        },
        surface: '#FFFFFF',
        muted: '#E8F0F3',
        line: '#CCFBF1',
        // Statuts de disponibilité des lits
        status: {
          dispo: '#16A34A', // vert : lits disponibles
          tendu: '#D97706', // ambre : service tendu
          plein: '#DC2626', // rouge : service plein / saturé
        },
      },
      fontFamily: {
        heading: ['Figtree', 'system-ui', 'sans-serif'],
        sans: ['"Noto Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15,118,110,0.04), 0 8px 24px -8px rgba(15,118,110,0.12)',
        card: '0 1px 3px rgba(15,118,110,0.06), 0 12px 32px -12px rgba(15,118,110,0.18)',
        glow: '0 0 0 1px rgba(20,184,166,0.15), 0 16px 48px -16px rgba(15,118,110,0.45)',
      },
      backgroundImage: {
        'hero-mesh':
          'radial-gradient(60% 60% at 15% 10%, rgba(45,212,191,0.18) 0%, transparent 60%), radial-gradient(50% 50% at 95% 0%, rgba(3,105,161,0.16) 0%, transparent 55%), radial-gradient(55% 55% at 80% 90%, rgba(20,184,166,0.14) 0%, transparent 60%)',
        'teal-gradient': 'linear-gradient(135deg, #0F766E 0%, #115E59 50%, #0369A1 100%)',
      },
      keyframes: {
        blob: {
          '0%,100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(24px,-32px) scale(1.08)' },
          '66%': { transform: 'translate(-20px,18px) scale(0.94)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(22,163,74,0.5)' },
          '70%': { boxShadow: '0 0 0 8px rgba(22,163,74,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(22,163,74,0)' },
        },
      },
      animation: {
        blob: 'blob 14s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 1.5s infinite',
        'pulse-ring': 'pulse-ring 2s ease-out infinite',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
