// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui-pro',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    '@pinia-plugin-persistedstate/nuxt',
  ],
  ssr: false,
  devtools: { enabled: true },
  app: {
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
    pageTransition: { name: 'page', mode: 'out-in' },
  },
  css: ['~/assets/css/main.css'],
  colorMode: {
    preference: 'system',
  },
  ui: {
    theme: {
      colors: [
        'primary',
        'secondary',
        'tertiary',
        'info',
        'success',
        'warning',
        'error',
      ],
    },
  },
  runtimeConfig: {
    public: {},
    adminServerUrl: process.env.NUXT_ADMIN_SERVER,
    cognito: {
      region: process.env.NUXT_COGNITO_REGION,
      userPoolId: process.env.NUXT_COGNITO_USER_POOL_ID,
      clientId: process.env.NUXT_COGNITO_CLIENT_ID,
      clientSecret: process.env.NUXT_COGNITO_CLIENT_SECRET,
      redirectUri: process.env.NUXT_COGNITO_REDIRECT_URI,
      logoutUri: process.env.NUXT_COGNITO_LOGOUT_URI,
    },
    s3: {
      bucket: process.env.NUXT_S3_BUCKET,
      region: process.env.NUXT_S3_REGION,
      accessKeyId: process.env.NUXT_S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.NUXT_S3_SECRET_ACCESS_KEY,
    },
    jwtCookieName: process.env.NUXT_JWT_COOKIE_NAME || 'oriane_auth',
  },
  compatibilityDate: '2025-05-15',
  nitro: {
    preset: 'bun',
    experimental: {
      openAPI: true,
    },
  },
  eslint: {
    config: {
      stylistic: {
        semi: true,
      },
    },
  },
  i18n: {
    locales: [
      { code: 'en', language: 'English', file: 'en.json' },
      { code: 'fr', language: 'Français', file: 'fr.json' },
      { code: 'es', language: 'Español', file: 'es.json' },
    ],
    defaultLocale: 'en',
    strategy: 'no_prefix',

    // FULLY turn off any browser-language sniffing or redirects:
    detectBrowserLanguage: {
      alwaysRedirect: false,
      useCookie: false,
      redirectOn: 'root',
      fallbackLocale: 'en',
    },
    bundle: {
      optimizeTranslationDirective: false,
    },
  },
  piniaPersistedstate: {
    storage: 'localStorage',
  },
  uiPro: {
    license: process.env.NUXT_UI_PRO_LICENSE,
  },
});
