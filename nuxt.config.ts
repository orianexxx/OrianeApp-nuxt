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
          content: 'INNOCV Smart Doc AI'
        }
      ],
      link: [
        {
          rel: 'icon',
          href: 'favicon.png',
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
  googleFonts: {
    display: 'swap',
    preconnect: true,
    families: {
      Orbitron: [400, 500, 700],
      Inter: '200..700'
    }
  },
  imports: {
    dirs: [
      'utils',
      'stores',
      'services'
    ]
  },
  modules: [
    '@nuxt/ui-pro',
    '@pinia/nuxt',
    '@pinia-plugin-persistedstate/nuxt',
    '@nuxtjs/i18n',
    '@nuxtjs/eslint-module'
  ],
  piniaPersistedstate: {
    storage: 'localStorage'
  },
  i18n: {
    langDir: 'locales/',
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
  eslint: {
    lintOnStart: false,
    formatter: 'prettier'
  }
})