import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  AuthFlowType,
  NotAuthorizedException,
} from '@aws-sdk/client-cognito-identity-provider';
import {
  defineEventHandler,
  readBody,
  setCookie,
  createError,
  getCookie,
  getHeader,
} from 'h3';
import type { H3Event } from 'h3';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { calculateSecretHash, parseIdTokenPayload } from '~/server/utils/auth';

export default defineEventHandler(async (event: H3Event) => {
  const runtimeConfig = useRuntimeConfig(event);
  const { cognito } = runtimeConfig;

  if (
    !cognito
    || !cognito.region
    || !cognito.clientId
    || !cognito.userPoolId
  ) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Server configuration error.',
    });
  }

  const body = await readBody(event);
  const { refreshToken } = body as {
    refreshToken: string;
  };

  if (!refreshToken || typeof refreshToken !== 'string') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Refresh token is required and must be a string.',
    });
  }

  /*
   * If the caller already supplies a (possibly not yet expired) access token
   * in the Authorization header we validate it first. When it is still valid
   * we can skip hitting Cognito entirely, avoiding unnecessary refresh
   * operations.
   */
  let existingAccessToken: string | undefined;
  let existingAccessPayload: Record<string, unknown> | undefined;
  const authHeader = getHeader(event, 'authorization');
  if (authHeader) {
    existingAccessToken = authHeader.startsWith('Bearer ')
      ? authHeader.substring(7)
      : authHeader;
  }

  if (existingAccessToken) {
    const verifier = CognitoJwtVerifier.create({
      userPoolId: cognito.userPoolId,
      tokenUse: 'access',
      clientId: cognito.clientId,
    });
    try {
      existingAccessPayload = await verifier.verify(existingAccessToken, {
        tokenUse: 'access',
        clientId: cognito.clientId,
      });
    } catch {
      // token invalid or expired – proceed to refresh
    }
  }

  if (existingAccessPayload && existingAccessToken) {
    const expSeconds = existingAccessPayload.exp as number;
    const iatSeconds = existingAccessPayload.iat as number;
    return {
      success: true,
      message: 'Access token still valid. No refresh performed.',
      data: {
        token: {
          accessToken: existingAccessToken,
          idToken: getCookie(event, 'oriane_id_token') ?? null,
          issuedAt: new Date(iatSeconds * 1000),
          expiresIn: expSeconds - Math.floor(Date.now() / 1000),
          expiresAt: new Date(expSeconds * 1000),
        },
      },
    };
  }

  const cognitoClient = new CognitoIdentityProviderClient({
    region: cognito.region,
  });

  const authParams = {
    AuthFlow: AuthFlowType.REFRESH_TOKEN_AUTH,
    ClientId: cognito.clientId,
    AuthParameters: {
      REFRESH_TOKEN: refreshToken,
    } as Record<string, string>,
  };

  if (cognito.clientSecret) {
    /*
     * When the app client is configured with a secret, Cognito expects a
     * valid SECRET_HASH that has been generated with the *exact* user name
     * that is linked to the provided refresh token. We try to infer this
     * user name from the ID token cookie that is always stored together
     * with the refresh-token on login. Even if the ID token is expired it
     * still contains the immutable claims we need (email / username).
     *
     * 1. Try to read the "oriane_id_token" cookie and decode the payload
     *    to obtain the email or the Cognito user name.
     * 2. Fallback to a user supplied "username" value in the request body.
     * 3. If we are still unable to determine the username we return a 400
     *    because generating a valid SECRET_HASH would be impossible.
     */
    let username: string | undefined;
    try {
      const idTokenCookie = getCookie(event, 'oriane_id_token');
      if (idTokenCookie && typeof idTokenCookie === 'string') {
        const payload = parseIdTokenPayload(idTokenCookie);
        username = (payload?.['cognito:username'] as string)
          ?? (payload?.username as string)
          ?? (payload?.email as string)
          ?? undefined;
      }
    } catch {
      // Ignore parsing errors – we'll fall back to the body.
    }

    if (!username) {
      /*
       * Many callers send the *current* (possibly soon-to-expire) access
       * token in the Authorization header when requesting a refresh. We can
       * leverage it to discover the username.
       */
      const authHeader = getHeader(event, 'authorization');
      const maybeBearer = authHeader?.startsWith('Bearer ')
        ? authHeader.substring(7)
        : authHeader;
      if (maybeBearer) {
        try {
          const payload = parseIdTokenPayload(maybeBearer);
          username = (payload?.['cognito:username'] as string)
            ?? (payload?.username as string)
            ?? (payload?.email as string)
            ?? (payload?.sub as string);
        } catch {
          /* swallow – we'll fallback further */
        }
      }
    }

    if (!username) {
      // Allow the client to explicitly send the username when required.
      const { username: bodyUsername } = body as { username?: string };
      if (bodyUsername && typeof bodyUsername === 'string') {
        username = bodyUsername;
      }
    }

    if (!username) {
      throw createError({
        statusCode: 400,
        statusMessage:
          'Unable to determine user name for secret hash calculation.',
        data: { code: 'MissingUsername' },
      });
    }

    authParams.AuthParameters.SECRET_HASH = calculateSecretHash(
      username,
      cognito.clientId,
      cognito.clientSecret,
    );
  }

  try {
    const command = new InitiateAuthCommand(authParams);
    const response = await cognitoClient.send(command);

    if (response.AuthenticationResult) {
      const {
        AccessToken,
        IdToken,
        ExpiresIn,
      } = response.AuthenticationResult;

      if (!AccessToken || !IdToken) {
        throw createError({
          statusCode: 500,
          statusMessage: 'Token refresh successful but tokens are missing.',
        });
      }

      const secureCookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/',
      };

      setCookie(
        event,
        'oriane_access_token',
        AccessToken,
        { ...secureCookieOptions, maxAge: ExpiresIn || 3600 },
      );
      setCookie(
        event,
        'oriane_id_token',
        IdToken,
        { ...secureCookieOptions, maxAge: ExpiresIn || 3600 },
      );

      return {
        success: true,
        message: 'Token refresh successful.',
        data: {
          token: {
            accessToken: AccessToken,
            idToken: IdToken,
            issuedAt: new Date(),
            expiresIn: ExpiresIn || 3600,
            expiresAt: new Date(
              Date.now() + (ExpiresIn || 3600) * 1000,
            ),
          },
        },
      };
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Token refresh failed: unexpected response from Cognito.',
    });
  } catch (error: unknown) {
    if ((error as { statusCode?: number })?.statusCode) throw error;

    if (error instanceof NotAuthorizedException) {
      throw createError({
        statusCode: 401,
        statusMessage: error.message || 'Invalid refresh token.',
        data: { code: error.name },
      });
    }

    const errorMessage = error instanceof Error && error.message
      ? error.message
      : 'An unexpected error occurred during token refresh.';

    throw createError({
      statusCode: 500,
      statusMessage: errorMessage,
      data: {
        code: error instanceof Error ? error.name : 'UnknownError',
      },
    });
  }
});
