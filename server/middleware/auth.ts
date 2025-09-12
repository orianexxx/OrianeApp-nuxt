import { CognitoJwtVerifier } from 'aws-jwt-verify';
import type { H3Event } from 'h3';
import { getHeader, sendError } from 'h3';
import { appDbClient } from '~/server/database/client';

const config = useRuntimeConfig();

const verifier = CognitoJwtVerifier.create({
  userPoolId: config.cognito.userPoolId,
  tokenUse: 'access',
  clientId: config.cognito.clientId,
});

const PROTECTED_API_ROUTES_PREFIX = '/api/';
const PUBLIC_API_ROUTES = [
  '/api/docs',
  '/api/app/auth/login',
  '/api/app/auth/signup',
  '/api/app/auth/reset-password',
  '/api/app/auth/change-password',
  '/api/app/auth/confirm-email',
  '/api/app/auth/forgot-password',
  '/api/app/auth/refresh-token',
  '/api/test/search-api-debug',
  '/api/test/search-debug',
  '/api/test/env-check',
  '/api/test/s3-check',
  '/api/test/upload-test',
  '/api/app/assets/video-grid',
];

export default defineEventHandler(async (event: H3Event) => {
  const path = event.node.req.url || '';
  if (path.startsWith(PROTECTED_API_ROUTES_PREFIX)
    && !PUBLIC_API_ROUTES.some(publicRoute => path.startsWith(publicRoute))
  ) {
    const authHeader = getHeader(event, 'authorization');
    const accessToken = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : authHeader;

    if (!accessToken) {
      console.error('No access token found for protected API route:', path);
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

      let dbUser = await appDbClient.findOne<{ id: string }>('users', {
        cognito_sub: payload.sub,
      });
      if (!dbUser) {
        dbUser = await appDbClient.insert<{ id: string }>('users', {
          cognito_sub: payload.sub,
          email: payload.email ?? null,
          last_login: new Date(),
          created_at: new Date(),
        });
      }

      event.context.auth = {
        user: {
          ...payload,
          id: dbUser?.id,
        },
      };
    } catch (error) {
      console.warn('Access token verification failed for API route:', path, error);
      return sendError(event, createError({
        statusCode: 401,
        statusMessage: 'Unauthorized: Invalid access token',
      }));
    }
  }
});

export async function requireUserSession(event: H3Event) {
  const session = event.context.auth;
  if (!session?.user?.id) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized',
    });
  }
  return session;
}
