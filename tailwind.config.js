/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './main.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        // Linear-inspired palette — Green accent
        base:    '#0b0d0b',
        surface: '#0f110f',
        overlay: '#141714',
        border:  '#1c221c',
        accent: {
          DEFAULT: '#5CF281',
          hover:   '#7AF59A',
          muted:   '#1a3d25',
        },
        lin: {
          50:  '#f0f7f0',
          100: '#e6ede6',
          200: '#c0d4c0',
          300: '#91ab91',
          400: '#627d62',
          500: '#3e503e',
          600: '#273027',
          700: '#1c221c',
          800: '#141714',
          900: '#0f110f',
          950: '#0b0d0b',
        },
        success: '#3dd68c',
        warning: '#f5c542',
        danger:  '#e5534b',
        // Keep legacy primary for backward compat
        primary: {
          50:  '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
      fontSize: {
        '2xs': ['10px', { lineHeight: '14px' }],
        'xs':  ['11px', { lineHeight: '16px' }],
        'sm':  ['12px', { lineHeight: '18px' }],
        'base':['13px', { lineHeight: '20px' }],
        'lg':  ['14px', { lineHeight: '20px' }],
        'xl':  ['16px', { lineHeight: '22px' }],
        '2xl': ['18px', { lineHeight: '24px' }],
        '3xl': ['22px', { lineHeight: '28px' }],
      },
      spacing: {
        '13': '3.25rem',
        '15': '3.75rem',
      },
      borderRadius: {
        'sm': '3px',
        DEFAULT: '5px',
        'md': '6px',
        'lg': '8px',
        'xl': '10px',
      },
      transitionDuration: {
        '150': '150ms',
        '200': '200ms',
      },
      width: {
        sidebar: '200px',
        rail:    '44px',
      },
    },
  },
  plugins: [],
}
