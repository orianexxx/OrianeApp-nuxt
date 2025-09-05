export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui-pro',
    '@nuxtjs/i18n',
    '@nuxt/image',
    '@pinia/nuxt',
    '@pinia-plugin-persistedstate/nuxt',
    '@scalar/nuxt',
  ],
  ssr: false,
  imports: {
    dirs: ['~/utils'],
  },
  devtools: { enabled: false },
  app: {
    head: {
      title: 'Oriane App',
      link: [
        {
          rel: 'icon',
          href: '/oriane_favicon.png',
          color: '#000000',
        },
      ],
    },
  },
  css: ['~/assets/css/main.css'],
  colorMode: {
    preference: 'dark',
  },
  runtimeConfig: {
    public: {
      version: process.env.NUXT_APP_VERSION || '0.0.0',
      versionLabel: process.env.NUXT_APP_VERSION_LABEL || '',
      logoUrl: process.env.NUXT_LOGO_URL,
      whatsappNumber: process.env.NUXT_WHATSAPP_NUMBER,
      validateAuthEveryMinutes: process.env.NUXT_VALIDATE_AUTH_EVERY_MINUTES || '15',
    },
    adminServerUrl: process.env.NUXT_ADMIN_SERVER,
    searchApiUrl: process.env.NUXT_SEARCH_API_URL,
    searchApiKey: process.env.NUXT_SEARCH_API_KEY,
    cognito: {
      region: process.env.NUXT_COGNITO_REGION,
      userPoolId: process.env.NUXT_COGNITO_USER_POOL_ID,
      clientId: process.env.NUXT_COGNITO_CLIENT_ID,
      clientSecret: process.env.NUXT_COGNITO_CLIENT_SECRET,
      redirectUri: process.env.NUXT_COGNITO_REDIRECT_URI,
      logoutUri: process.env.NUXT_COGNITO_LOGOUT_URI,
    },
    s3: {
      app: process.env.NUXT_S3_APP,
      videos: process.env.NUXT_S3_VIDEOS,
      frames: process.env.NUXT_S3_FRAMES,
      handles: process.env.NUXT_S3_HANDLES,
      region: process.env.NUXT_S3_REGION,
      accessKeyId: process.env.NUXT_S3_ACCESS_KEY,
      secretAccessKey: process.env.NUXT_S3_SECRET_ACCESS_KEY,
    },
    databases: {
      app: {
        host: process.env.NUXT_APP_DB_HOST,
        port: process.env.NUXT_APP_DB_PORT,
        name: process.env.NUXT_APP_DB_NAME,
        user: process.env.NUXT_APP_DB_USER,
        password: process.env.NUXT_APP_DB_PASSWORD,
        encryptionKey: process.env.NUXT_APP_DB_ENCRYPTION_KEY,
      },
      admin: {
        host: process.env.NUXT_ADMIN_DB_HOST,
        port: process.env.NUXT_ADMIN_DB_PORT,
        name: process.env.NUXT_ADMIN_DB_NAME,
        user: process.env.NUXT_ADMIN_DB_USER,
        password: process.env.NUXT_ADMIN_DB_PASSWORD,
      },
    },
  },
  experimental: {
    viewTransition: true,
  },
  compatibilityDate: '2025-05-15',
  nitro: {
    preset: 'bun',
    experimental: {
      openAPI: true,
    },
    // Configuration for handling large file uploads
    routeRules: {
      '/api/core/content/**': {
        cors: true,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
        },
      },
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
  icon: {
    serverBundle: 'remote',
  },
  piniaPersistedstate: {
    storage: 'localStorage',
  },
  scalar: {
    // spec: {
    //   url: '/api/docs/openapi.json',
    // },
    pathRouting: {
      basePath: '/api/docs',
    },
    theme: 'default',
    layout: 'modern',
    showSidebar: true,
    authentication: {
      preferredSecurityScheme: 'BearerAuth',
    },
  },
  uiPro: {
    license: process.env.NUXT_UI_PRO_LICENSE,
  },
});
