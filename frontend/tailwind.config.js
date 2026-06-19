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
          600: '#0F766E',
          700: '#115E59',
          900: '#134E4A',
        },
        secondary: '#14B8A6',
        accent: '#0369A1', // bleu professionnel (CTA)
        surface: '#FFFFFF',
        muted: '#E8F0F3',
        line: '#99F6E4',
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
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
