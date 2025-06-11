export default defineAppConfig({
  baseURL: '/',
  head: {
    title: 'Oriane App',
    meta: [
      { charset: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        name: 'description',
        content: 'Oriane App - Unlock the true power of your content',
      },
    ],
    link: [
      {
        rel: 'icon',
        href: '/oriane_favicon.png',
        color: '#000000',
      },
    ],
  },
  pageTransition: { name: 'page', mode: 'out-in' },
  layoutTransition: { name: 'layout', mode: 'out-in' },
  ui: {
    colors: {
      primary: 'primary',
      primary10: 'primary-10',
      secondary: 'secondary',
      terciary: 'terciary',
      terciary75: 'terciary-75',
      inverted: 'inverted',
      neutral: 'stone',
      info: 'blue',
      success: 'green',
      warning: 'yellow',
      error: 'red',
    },
    formField: {
      slots: {
        label: 'text-base',
      },
    },
    modal: {
      slots: {
        overlay: 'bg-white/50 dark:bg-black/50',
        header: 'bg-white dark:bg-black rounded-t-lg',
        body: 'bg-white dark:bg-black',
        footer: 'bg-white dark:bg-black rounded-b-lg',
        close: 'absolute top-4 end-4 rounded-full',
      },
    },
    toast: {
      slots: {
        root: 'bg-white dark:bg-black',
        icon: 'text-black dark:text-white',
        title: 'text-black dark:text-white',
        description: 'text-black dark:text-white',
      },
    },
    button: {
      slots: {
        base: 'focus:outline-none focus:ring-0 ring-0',
        variant: {
          ghost: 'focus:outline-none focus:ring-0 ring-0',
        },
      },
    },
    switch: {
      slots: {
        thumb: 'bg-neutral-100 dark:!bg-neutral-900',
      },
    },
  },
});
