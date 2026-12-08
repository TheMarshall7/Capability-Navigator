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
        // Youbility brand — confident, friendly blue
        brand: {
          50: '#EAF3FF',
          100: '#D4E8FF',
          200: '#A9D2FF',
          300: '#74B6FE',
          400: '#3A98FC',
          500: '#1A7CFA',
          600: '#0061F9',
          700: '#0050D6',
          800: '#0042AD',
          900: '#00358A',
        },
        cyan: { DEFAULT: '#05C8FE', light: '#E0F8FF' },
        sky: { DEFAULT: '#0A8FE8', light: '#E3F4FE' },
        ink: '#0A2257',
        slate: { DEFAULT: '#5B6B85', 50: '#F4F7FB', 300: '#B6C2D6' },
        line: '#DCE6F5',
        canvas: '#F3F8FE',
        // legacy aliases (kept so older class names still resolve to the new palette)
        accent: '#0061F9',
        'accent-light': '#EAF3FF',
        teal: '#0A8FE8',
        'teal-light': '#E3F4FE',
        cream: '#F3F8FE',
        charcoal: '#0A2257',
        muted: '#5B6B85',
        border: '#DCE6F5',
      },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-display)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        logo: ['var(--font-logo)', 'var(--font-display)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(10,34,87,.04), 0 4px 16px -4px rgba(10,34,87,.06)',
        lift: '0 2px 4px rgba(10,34,87,.04), 0 12px 32px -8px rgba(0,97,249,.18)',
        glow: '0 0 0 4px rgba(0,97,249,.12)',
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
