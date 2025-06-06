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
        content: 'Oriane App',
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
  // pageTransition: { name: 'page', mode: 'out-in' },
  // layoutTransition: { name: 'layout', mode: 'out-in' },
  ui: {
    colors: {
      primary: 'purple',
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
  },
});
