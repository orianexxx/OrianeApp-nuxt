import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { getHeader, sendError } from 'h3';
import type { H3Event } from 'h3';
import { getServerSession } from '#auth';

const config = useRuntimeConfig();

const verifier = CognitoJwtVerifier.create({
  userPoolId: config.cognito.userPoolId,
  tokenUse: 'access',
  clientId: config.cognito.clientId,
});

const PROTECTED_API_ROUTES_PREFIX = '/api/';
const PUBLIC_API_ROUTES = [
  '/api/docs',
  '/api/auth/login',
  '/api/auth/signup',
  '/api/auth/reset-password',
  '/api/auth/change-password',
  '/api/auth/confirm-email',
  '/api/auth/forgot-password',
];

export default defineEventHandler(async (event: H3Event) => {
  return;
  const path = event.node.req.url || '';
  if (path.startsWith(PROTECTED_API_ROUTES_PREFIX)
    && !PUBLIC_API_ROUTES.some(publicRoute => path.startsWith(publicRoute))
  ) {
    const authHeader = getHeader(event, 'authorization');
    const accessToken = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : authHeader;

    if (!accessToken) {
      console.log('No access token found for protected API route:', path);
      return sendError(event, createError({
        statusCode: 401,
        statusMessage: 'Unauthorized: No access token',
      }));
    }

    try {
      const payload = await verifier.verify(accessToken, {
        tokenUse: 'access',
        clientId: config.cognito.clientId,
      });
      event.context.auth = { user: payload };
    } catch (error) {
      console.error('Access token verification failed for API route:', path, error);
      // TODO: handle token expiry here by trying to refresh it
      return sendError(event, createError({
        statusCode: 401,
        statusMessage: 'Unauthorized: Invalid access token',
      }));
    }
  }
});

export async function requireUserSession(event: any) {
  const session = await getServerSession(event);
  if (!session?.user?.id) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized',
    });
  }
  return session;
}
