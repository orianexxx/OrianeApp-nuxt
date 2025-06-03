import type { Config } from 'tailwindcss';

const config: Config = {
  theme: {
    extend: {
      backgroundImage: {
        'brand-gradient':
          'linear-gradient(90deg, var(--color-primary-400), var(--color-primary-600))',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
      },
    },
  },
  plugins: [],
};

export default config;
