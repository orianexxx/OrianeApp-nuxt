const VERIFY_EVERY = 15 * 60 * 1000; // 15 minutes

export default defineNuxtRouteMiddleware(async (to) => {
  return;
  // Don’t run on the server
  if (import.meta.server) {
    return;
  }

  // Public routes
  const publicPages = ['/login', '/signup', '/forgot-password', '/change-password'];
  const isPublic = publicPages.includes(to.path);

  // Auth store
  const { auth } = useStore();
  const lastVerified = auth.lastVerified;
  const isAuth = auth.isAuth;

  // If the user is authenticated and the token was verified in the last 15 minutes,
  // skip verification
  if (isAuth && lastVerified instanceof Date
    && (lastVerified.getTime() + VERIFY_EVERY) > Date.now()) {
    return;
  }

  // Determine if the user is “logged in” and their token is actually valid
  //    - If auth.isAuth is false, tokenValid will be false immediately
  //    - If auth.isAuth is true, await auth.validateToken()
  const tokenValid = await auth.validateToken();

  if (!tokenValid && !isPublic) {
    return navigateTo('/login');
  }

  if (tokenValid && isPublic) {
    return navigateTo('/');
  }
});
