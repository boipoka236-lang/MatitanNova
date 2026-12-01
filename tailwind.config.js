/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#080D19',
          900: '#10182B',
          850: '#141E36',
          800: '#17243A',
          700: '#243254',
        },
        brand: {
          blue: '#2677FF',
          cyan: '#32D5F5',
          violet: '#8257FF',
          muted: '#94A3B8',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 36px -10px rgba(38, 119, 255, 0.35)',
        'glow-cyan': '0 0 36px -10px rgba(50, 213, 245, 0.32)',
        'glow-violet': '0 0 40px -12px rgba(130, 87, 255, 0.35)',
      },
    },
  },
  plugins: [],
};
