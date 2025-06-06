export default defineAppConfig({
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
