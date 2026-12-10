import type { Config } from 'tailwindcss'
import { THEME_KEYS } from './src/lib/theme/themes'

const v = (k: string) => `rgb(var(--yb-${k}) / <alpha-value>)`

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Every brand colour reads from a theme variable (see src/lib/theme/themes.ts),
        // so the person's chosen theme re-colours the whole site.
        brand: {
          50: v('50'), 100: v('100'), 200: v('200'), 300: v('300'), 400: v('400'),
          500: v('500'), 600: v('600'), 700: v('700'), 800: v('800'), 900: v('900'),
        },
        cyan: { DEFAULT: v('cyan'), light: v('cyan-light') },
        sky: { DEFAULT: v('sky'), light: v('sky-light') },
        ink: v('ink'),
        slate: { DEFAULT: v('slate'), 50: v('slate-50'), 300: v('slate-300') },
        line: v('line'),
        canvas: v('canvas'),
        yb: Object.fromEntries(THEME_KEYS.map(k => [k, v(k)])),
        // legacy aliases (kept so older class names still resolve to the theme palette)
        accent: v('600'),
        'accent-light': v('50'),
        teal: v('sky'),
        'teal-light': v('sky-light'),
        cream: v('canvas'),
        charcoal: v('ink'),
        muted: v('slate'),
        border: v('line'),
      },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-display)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        logo: ['var(--font-logo)', 'var(--font-display)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(var(--yb-ink) / .04), 0 4px 16px -4px rgb(var(--yb-ink) / .06)',
        lift: '0 2px 4px rgb(var(--yb-ink) / .04), 0 12px 32px -8px rgb(var(--yb-600) / .18)',
        glow: '0 0 0 4px rgb(var(--yb-600) / .12)',
      },
      keyframes: {
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        ping2: { '0%': { transform: 'scale(1)', opacity: '.6' }, '80%,100%': { transform: 'scale(2.4)', opacity: '0' } },
      },
      animation: {
        shimmer: 'shimmer 2.4s linear infinite',
        float: 'float 5s ease-in-out infinite',
        ping2: 'ping2 1.8s cubic-bezier(0,0,.2,1) infinite',
      },
    },
  },
  plugins: [],
}

export default config
