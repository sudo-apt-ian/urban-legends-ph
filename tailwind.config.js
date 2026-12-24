/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B0B09',
        panel: '#121210',
        panel2: '#171713',
        bone: '#F2EFE6',
        muted: '#A8A294',
        lime: '#C8FF3D',
        yellow: '#FFD447',
        line: 'rgba(242, 239, 230, 0.12)',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 20px 60px -20px rgba(200, 255, 61, 0.25)',
        card: '0 1px 0 rgba(242,239,230,0.04) inset, 0 24px 48px -32px rgba(0,0,0,0.9)',
      },
      keyframes: {
        'marquee': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
      },
    },
  },
  plugins: [],
};