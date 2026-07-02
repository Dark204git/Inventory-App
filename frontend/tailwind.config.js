/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Design tokens -- "till & ledger" palette
        ink: {
          950: '#0B1120', // sidebar / deepest surface
          900: '#111827',
          800: '#1F2937',
        },
        paper: {
          DEFAULT: '#F7F5F0', // warm receipt-paper background
          100: '#FFFFFF',
          200: '#F1EEE6',
        },
        brass: {
          50: '#FBF3E3',
          100: '#F5E4BC',
          400: '#D6A84A',
          500: '#C08A2E', // primary accent (till/brass)
          600: '#9C6F22',
          700: '#7A5619',
        },
        ledger: {
          green: '#1F7A5C', // paid / positive
          amber: '#B4790A', // partially paid
          red: '#DC2626', // due / out-of-stock
        },
      },
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.06), 0 8px 24px -12px rgba(15, 23, 42, 0.15)',
        panel: '0 12px 40px -16px rgba(15, 23, 42, 0.25)',
      },
      animation: {
        'pulse-danger': 'pulseDanger 1.6s ease-in-out infinite',
      },
      keyframes: {
        pulseDanger: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(220, 38, 38, 0.45)' },
          '50%': { boxShadow: '0 0 0 8px rgba(220, 38, 38, 0)' },
        },
      },
    },
  },
  plugins: [],
};
