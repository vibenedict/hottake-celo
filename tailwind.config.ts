import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ht: {
          bg:            '#08090A',
          surface:       '#101214',
          'surface-tick':'#0E1012',
          border:        'rgba(255,255,255,.08)',
          'border-strong': 'rgba(255,255,255,.12)',
          coral:         '#E85C34',
          'coral-dim':   'rgba(232,92,52,0.12)',
          green:         '#35D07F',
          'green-dim':   'rgba(53,208,127,0.12)',
          red:           '#E8465F',
          'red-dim':     'rgba(232,70,95,0.12)',
          text1:         '#E8EAE6',
          text2:         'rgba(232,234,230,.55)',
          text3:         'rgba(232,234,230,.4)',
        },
      },
      fontFamily: {
        display: ['var(--font-barlow)', 'system-ui', 'sans-serif'],
        sans:    ['var(--font-sora)', 'system-ui', 'sans-serif'],
        mono:    ['var(--font-plex-mono)', 'ui-monospace', 'SF Mono', 'monospace'],
      },
      borderRadius: {
        'ht-sm':    '6px',
        'ht-md':    '8px',
        'ht-lg':    '10px',
        'ht-sheet': '16px',
      },
      animation: {
        'ht-blink':   'ht-blink 1.1s ease-in-out infinite',
        'ht-pulse':   'ht-pulse 1.8s ease-out infinite',
        'ht-marquee': 'ht-marquee 22s linear infinite',
        'ht-sheet-up':'ht-sheet-up 0.28s ease both',
        'ht-in':      'ht-in 0.3s ease-out both',
      },
      keyframes: {
        'ht-blink': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '.25' },
        },
        'ht-pulse': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(232,92,52,0.45)' },
          '50%':      { boxShadow: '0 0 0 8px rgba(232,92,52,0)' },
        },
        'ht-marquee': {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'ht-sheet-up': {
          '0%':   { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        'ht-in': {
          '0%':   { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
