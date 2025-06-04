import type { Config } from 'tailwindcss';

const config: Config = {
  theme: {
    extend: {
      backgroundImage: {
        'brand-gradient':
          'linear-gradient(90deg, var(--color-primary-400), var(--color-primary-600))',
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'Helvetica Neue', 'ui-sans-serif', 'system-ui',
          'BlinkMacSystemFont', 'Segoe UI', 'Helvetica', 'Apple Color Emoji', 'Arial',
          'sans-serif', 'Segoe UI Emoji', 'Segoe UI Symbol'],
      },
    },
  },
  plugins: [],
};

export default config;
