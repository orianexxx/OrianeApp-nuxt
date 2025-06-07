export default defineNuxtRouteMiddleware(async (to) => {
  return;
  // 1) Don’t run on the server
  if (import.meta.server) {
    return;
  }

  const { auth } = useStore();

  // 2) Define which routes do NOT require authentication
  const publicPages = ['/login', '/signup', '/forgot-password', '/change-password'];
  const isPublic = publicPages.includes(to.path);

  // 3) Determine if the user is “logged in” and their token is actually valid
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
