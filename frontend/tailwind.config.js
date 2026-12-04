import flowbiteReact from "flowbite-react/plugin/tailwindcss";

// Every colour resolves through a CSS variable so the same class name works in
// both themes. `rgb(var(--x) / <alpha-value>)` keeps Tailwind's opacity
// modifiers (bg-ink/5) working.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    ".flowbite-react/class-list.json"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        canvas: v('canvas'),
        card: v('card'),
        surface: {
          DEFAULT: v('surface'),
          2: v('surface-2'),
          3: v('surface-3'),
          4: v('surface-4'),
        },
        line: {
          DEFAULT: 'rgb(var(--line) / var(--line-a))',
          strong: 'rgb(var(--line) / var(--line-strong-a))',
        },
        ink: {
          DEFAULT: v('ink'),
          dim: v('ink-dim'),
          mute: v('ink-mute'),
        },
        accent: {
          DEFAULT: v('accent'),
          soft: v('accent-soft'),
          strong: v('accent-strong'),
          deep: v('accent-deep'),
          ink: v('accent-ink'),
        },
        accent2: {
          DEFAULT: v('accent'),
          soft: v('accent'),
        },
        ok: v('ok'),
        warn: v('warn'),
        bad: v('bad'),
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        pop: 'var(--shadow-pop)',
        glow: 'var(--shadow-glow)',
        ring: 'var(--shadow-ring)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out both',
        'fade-up': 'fadeUp 0.45s cubic-bezier(0.22,1,0.36,1) both',
        'slide-in': 'slideIn 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'shimmer': 'shimmer 1.6s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.96)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [flowbiteReact],
}
