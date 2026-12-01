/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      colors: {
        navy: {
          950: '#030712',
          900: '#0a0f1e',
          800: '#0f1629',
          700: '#141d35',
          600: '#1a2540',
          500: '#1e2d4d',
        },
        neon: {
          blue:   '#4f7cff',
          cyan:   '#00d4ff',
          green:  '#00ff88',
          purple: '#a855f7',
          red:    '#ff3366',
          orange: '#ff8c42',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':  'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gradient-brand':  'linear-gradient(135deg, #4f7cff, #00d4ff)',
        'gradient-danger': 'linear-gradient(135deg, #ff3366, #ff6b35)',
        'gradient-success':'linear-gradient(135deg, #00ff88, #00d4ff)',
        'gradient-warn':   'linear-gradient(135deg, #fbbf24, #f97316)',
      },
      boxShadow: {
        'neon-blue':   '0 0 20px rgba(79,124,255,0.4)',
        'neon-cyan':   '0 0 20px rgba(0,212,255,0.4)',
        'neon-green':  '0 0 20px rgba(0,255,136,0.4)',
        'neon-red':    '0 0 20px rgba(255,51,102,0.4)',
        'glass':       '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
        'card':        '0 4px 24px rgba(0,0,0,0.3)',
      },
      animation: {
        'spin-slow':     'spin 8s linear infinite',
        'pulse-fast':    'pulse 1s cubic-bezier(0.4,0,0.6,1) infinite',
        'bounce-subtle': 'bounce 2s infinite',
      },
    },
  },
  plugins: [],
}
