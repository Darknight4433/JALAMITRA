/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#06110c',
          900: '#0a1b13',
          850: '#0f251a',
          800: '#143022',
          700: '#1d4431',
          600: '#265c42',
        },
        charcoal: {
          950: '#0b0e0d',
          900: '#111614',
          850: '#161d1a',
          800: '#1c2420',
          700: '#27322d',
          600: '#36443d',
        },
        emerald: {
          glow: '#10b981',
          soft: '#34d399',
          deep: '#059669',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.35)',
        emerald: '0 0 24px rgba(16, 185, 129, 0.14)',
      },
    },
  },
  plugins: [],
};
