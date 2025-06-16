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
} from 'h3';
import type { H3Event } from 'h3';
import { calculateSecretHash } from '~/server/utils/auth';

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
    const username = 'user';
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
