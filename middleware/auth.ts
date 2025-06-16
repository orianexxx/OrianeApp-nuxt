export default defineNuxtRouteMiddleware(async (to) => {
  /* Don’t run on the server */
  if (import.meta.server) return;

  const publicPages = new Set([
    '/login',
    '/signup',
    '/forgot-password',
    '/change-password',
  ]);
  const isPublic = publicPages.has(to.path);

  const { public: { verifyTokenEveryMinutes } } = useRuntimeConfig();

  const { auth } = useStore();
  const toasts = useToasts();

  let tokenValid = false;

  if (auth.isAuth) {
    const verifyEveryMs = Number(verifyTokenEveryMinutes) * 60_000;
    const timeToVerifyToken = auth.lastVerified instanceof Date
      && (Date.now() - auth.lastVerified.getTime()) > verifyEveryMs;

    if (!timeToVerifyToken) {
      tokenValid = await auth.validateToken();
    } else if (auth.rememberMe) {
      tokenValid = await auth.refreshToken();
      if (tokenValid) {
        toasts.auth.middleware.sessionRefreshed();
      }
    }
  } else if (auth.token.accessToken && auth.token.refreshToken) {
    tokenValid = await auth.validateToken();
  }

  if (!tokenValid && !isPublic) {
    toasts.auth.middleware.sessionExpired();
    return navigateTo('/login');
  }

  if (tokenValid && isPublic) {
    return navigateTo('/');
  }
});
