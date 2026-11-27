import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#F8F5EF',
          soft: '#FCFBF8',
          warm: '#F2EDE4',
          border: '#E2DBD0',
        },
        cream: {
          DEFAULT: '#F2EDE4',
          soft: '#F8F5EF',
        },
        sage: {
          bg: '#EEF1EB',
          light: '#F5F7F3',
          border: '#CFD6CA',
          DEFAULT: '#A8B5A0',
          muted: '#8FA086',
          dark: '#667761',
          deep: '#465442',
        },
        forest: {
          DEFAULT: '#667761',
          dark: '#3D4939',
          light: '#7F9179',
        },
        rose: {
          petal: '#FAF1F3',
          blush: '#F2DCE1',
          dusty: '#C98291',
          DEFAULT: '#C98291',
          berry: '#873F50',
          dark: '#6D2E3D',
        },
        burgundy: {
          DEFAULT: '#873F50',
          dark: '#6D2E3D',
          light: '#C98291',
          soft: '#F6E8EC',
        },
        ink: {
          DEFAULT: '#24201E',
          muted: '#5F5752',
        },
        charcoal: '#24201E',
      },
      fontFamily: {
        // Modern readable sans-serif (Manrope)
        sans: ["var(--font-manrope)", "system-ui", "-apple-system", "sans-serif"],
        body: ["var(--font-manrope)", "system-ui", "-apple-system", "sans-serif"],
        source: ["var(--font-manrope)", "system-ui", "-apple-system", "sans-serif"],
        subheader: ["var(--font-manrope)", "system-ui", "-apple-system", "sans-serif"],
        futura: ["var(--font-manrope)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-manrope)", "ui-monospace", "monospace"],

        // Editorial serif (Newsreader)
        serif: ["var(--font-newsreader)", "Georgia", "serif"],
        title: ["var(--font-newsreader)", "Georgia", "serif"],
        quincy: ["var(--font-newsreader)", "Georgia", "serif"],
        editorial: ["var(--font-newsreader)", "Georgia", "serif"],
        script: ["var(--font-newsreader)", "Georgia", "serif"],
      },
      letterSpacing: {
        'subheader': '0.22em',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'scroll-left': 'scrollLeft 32s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.7', transform: 'scale(1.06)' },
        },
        scrollLeft: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
export default config;
