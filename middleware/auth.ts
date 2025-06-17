export default defineNuxtRouteMiddleware(async (to) => {
  /* Don't run on the server */
  if (import.meta.server) return;

  const publicPages = new Set([
    '/login',
    '/signup',
    '/forgot-password',
    '/change-password',
  ]);
  const isPublic = publicPages.has(to.path);

  const { public: { validateAuthEveryMinutes } } = useRuntimeConfig();

  const { auth } = useStore();
  const toasts = useToasts();

  let tokenValid = false;

  if (auth.isAuth) {
    const verifyEveryMs = Number(validateAuthEveryMinutes) * 60_000;

    let lastVerifiedMs = 0;
    if (auth.lastVerified) {
      if (auth.lastVerified instanceof Date) {
        lastVerifiedMs = auth.lastVerified.getTime();
      } else if (typeof (auth.lastVerified as unknown) === 'string') {
        const parsed = Date.parse(auth.lastVerified as string);
        if (!Number.isNaN(parsed)) {
          lastVerifiedMs = parsed;
        }
      }
    }

    const shouldReverify = (Date.now() - lastVerifiedMs) > verifyEveryMs;

    if (shouldReverify) {
      if (auth.rememberMe) {
        tokenValid = await auth.refreshToken();
        if (tokenValid) {
          toasts.auth.middleware.sessionRefreshed();
        }
      } else {
        tokenValid = await auth.validateToken();
      }
    } else {
      /* Token was recently verified, consider it still valid */
      tokenValid = true;
    }
  } else if (auth.token.accessToken && auth.token.refreshToken) {
    /* If user has tokens but is not marked as authenticated (e.g. after reload) */
    if (auth.rememberMe) {
      tokenValid = await auth.refreshToken();
      if (tokenValid) {
        toasts.auth.middleware.sessionRefreshed();
      }
    } else {
      tokenValid = await auth.validateToken();
    }
  }

  if (!tokenValid && !isPublic) {
    toasts.auth.middleware.sessionExpired();
    return navigateTo('/login');
  }

  if (tokenValid && isPublic) {
    return navigateTo('/');
  }
});
