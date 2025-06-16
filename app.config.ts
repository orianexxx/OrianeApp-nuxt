/* eslint-disable max-len */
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
      primary: 'purple',
      neutral: 'stone',
      info: 'blue',
      success: 'green',
      warning: 'yellow',
      error: 'red',
    },
    formField: {
      slots: {
        label: 'text-md',
      },
    },
    input: {
      slots: {
        base: '!bg-transparent p-[8px] text-md',
      },
    },
    modal: {
      slots: {
        overlay: 'bg-white/50 dark:bg-black/50',
        header: 'bg-white dark:bg-black rounded-t-lg !border-none',
        body: 'bg-white dark:bg-black !border-none !p-0 !px-6',
        footer: 'bg-white dark:bg-black rounded-b-lg !border-none',
        content: '!divide-none !divide-y-0 !divide-transparent',
        close: 'absolute top-4 end-4 rounded-full bg-white dark:bg-black hover:bg-black10 dark:hover:bg-white10',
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
        leadingIcon: '!w-[20px] !h-[20px] text-black dark:text-white',
        trailingIcon: '!w-[20px] !h-[20px] text-black dark:text-white',
      },
    },
    switch: {
      slots: {
        thumb: 'bg-neutral-100 dark:!bg-neutral-900',
      },
    },
    icon: {
      size: 20,
      loading: 'i-hugeicons-loading',
    },
    slideover: {
      slots: {
        content: '!w-80 bg-white dark:bg-black p-2 sm:p-2 sm:shadow-none ring-black10 dark:ring-white10',
        body: 'border-none p-2 sm:p-2',
        footer: 'border-none justify-end p-2 sm:p-2',
        header: 'border-none p-2 sm:p-2 min-h-10',
      },
    },
    container: {
      base: '!p-0 max-w-[720px] flex flex-col items-center justify-center min-h-screen',
    },
    skeleton: {
      base: 'bg-black10 dark:bg-white10 border-none',
    },
  },
});
