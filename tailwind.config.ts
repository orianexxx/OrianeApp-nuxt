import type { Config } from 'tailwindcss';

export default <Partial<Config>>{
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'rgb(var(--color-primary))',
          10: 'rgba(var(--color-primary-10))',
        },
        secondary: {
          DEFAULT: 'rgb(var(--color-secondary))',
        },
        terciary: {
          DEFAULT: 'rgb(var(--color-terciary))',
          75: 'rgba(var(--color-terciary-75))',
        },
        inverted: {
          DEFAULT: 'rgb(var(--color-inverted))',
        },
      },
    },
  },
};
