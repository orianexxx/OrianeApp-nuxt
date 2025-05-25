// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  devtools: { enabled: true },
  ssr: false,
  app: {
    baseURL: '/',
    head: {
      title: 'Oriane App',
      meta: [
        { charset: 'utf-8' },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1'
        },
        {
          name: 'description',
          content: 'Oriane App'
        }
      ],
      link: [
        {
          rel: 'icon',
          href: 'oriane_favicon.png',
          color: '#000000'
        }
      ]
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  },
  nitro: {
    preset: 'bun'
  },
  runtimeConfig: {
    public: {}
  },
  css: ['~/assets/css/main.css'],
  uiPro: {
    license: process.env.NUXT_UI_PRO_LICENSE
  },
  modules: [
    '@nuxt/content',
    '@nuxt/fonts',
    '@nuxt/image',
    '@nuxt/test-utils',
    '@nuxt/scripts',
    '@nuxt/ui-pro',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    '@pinia-plugin-persistedstate/nuxt',
    '@nuxt/eslint'
    // '@nuxtjs/eslint-module'
  ],
  imports: {
    dirs: [
      'utils',
      'stores',
    ]
  },
  piniaPersistedstate: {
    storage: 'localStorage'
  },
  i18n: {
    langDir: '../locales/',
    defaultLocale: 'en',
    locales: [
      { code: 'en', iso: 'en-US', file: 'en.ts' },
      { code: 'es', iso: 'es-ES', file: 'es.ts' },
      { code: 'fr', iso: 'fr-FR', file: 'fr.ts' }
    ],
    strategy: 'no_prefix'
  },
  colorMode: {
    preference: 'system'
  },
  ui: {
    // icons: [
    //   'heroicons',
    // ],
    theme: {
      colors: [
        'primary',
        'secondary',
        'tertiary',
        'info',
        'success',
        'warning',
        'error'
      ]
    },
  },
})