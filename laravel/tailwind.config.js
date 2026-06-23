import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './app/Livewire/**/*.php',
        './vendor/livewire/livewire/src/**/*.blade.php',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Source Sans 3', ...defaultTheme.fontFamily.sans],
                display: ['Lexend', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                // Design system "Trust & Authority" (santé) — teal + bleu professionnel
                brand: {
                    50: '#F0FDFA',
                    100: '#CCFBF1',
                    200: '#99F6E4',
                    300: '#5EEAD4',
                    400: '#2DD4BF',
                    500: '#14B8A6', // secondaire
                    600: '#0F766E', // primaire
                    700: '#115E59',
                    800: '#134E4A', // foreground
                    900: '#042F2E',
                },
                accent: {
                    50: '#F0F9FF',
                    100: '#E0F2FE',
                    400: '#38BDF8',
                    500: '#0EA5E9',
                    600: '#0369A1', // CTA / accent
                    700: '#075985',
                },
                // Statuts de disponibilité (vert / ambre / rouge)
                dispo: {
                    ok: '#16A34A',
                    'ok-bg': '#DCFCE7',
                    warn: '#D97706',
                    'warn-bg': '#FEF3C7',
                    full: '#DC2626',
                    'full-bg': '#FEE2E2',
                },
            },
            boxShadow: {
                card: '0 1px 2px 0 rgb(15 118 110 / 0.04), 0 4px 16px -4px rgb(15 118 110 / 0.10)',
                'card-hover': '0 8px 30px -6px rgb(15 118 110 / 0.18)',
            },
            keyframes: {
                'fade-up': {
                    '0%': { opacity: '0', transform: 'translateY(12px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                'pulse-dot': {
                    '0%, 100%': { opacity: '1', transform: 'scale(1)' },
                    '50%': { opacity: '0.45', transform: 'scale(0.85)' },
                },
            },
            animation: {
                'fade-up': 'fade-up 0.4s ease-out both',
                'pulse-dot': 'pulse-dot 1.6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
        },
    },

    plugins: [forms],
};
