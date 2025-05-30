import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  AuthFlowType,
  NotAuthorizedException,
  UserNotFoundException,
  UserNotConfirmedException,
  PasswordResetRequiredException,
  type InitiateAuthCommandInput,
} from "@aws-sdk/client-cognito-identity-provider";
import { defineEventHandler, readBody, setCookie, createError } from 'h3';
import type { H3Event } from 'h3';
import { createHmac } from 'crypto';

interface RuntimeConfigCognito {
  region: string;
  clientId: string;
  clientSecret?: string;
  userPoolId: string; // Though not directly used in login command, good to have for consistency
}

interface MyRuntimeConfig {
  cognito: RuntimeConfigCognito;
  // other runtime configs
}

function calculateSecretHash(
  username: string,
  clientId: string,
  clientSecret: string
): string {
  const hmac = createHmac('sha256', clientSecret);
  hmac.update(username + clientId);
  return hmac.digest('base64');
}

export default defineEventHandler(async (event: H3Event) => {
  const runtimeConfig = useRuntimeConfig(event) as MyRuntimeConfig;
  const { cognito } = runtimeConfig;

  if (!cognito || !cognito.region || !cognito.clientId) {
    console.error('Cognito configuration is missing or incomplete.');
    throw createError({
      statusCode: 500,
      statusMessage: 'Server configuration error.',
    });
  }

  const body = await readBody(event);
  const { username, password } = body;

  if (!username || typeof username !== 'string' || !password || typeof password !== 'string') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Username and password are required and must be strings.',
    });
  }

  const cognitoClient = new CognitoIdentityProviderClient({
    region: cognito.region,
  });

  const authParams: InitiateAuthCommandInput = {
    AuthFlow: AuthFlowType.USER_PASSWORD_AUTH,
    ClientId: cognito.clientId,
    AuthParameters: {
      USERNAME: username,
      PASSWORD: password,
    },
  };

  if (cognito.clientSecret) {
    if (!authParams.AuthParameters) authParams.AuthParameters = {}; // Should be initialized already
    authParams.AuthParameters.SECRET_HASH = calculateSecretHash(
      username,
      cognito.clientId,
      cognito.clientSecret
    );
  }

  try {
    const command = new InitiateAuthCommand(authParams);
    const response = await cognitoClient.send(command);

    if (response.AuthenticationResult) {
      const { AccessToken, IdToken, RefreshToken, ExpiresIn } = response.AuthenticationResult;

      const secureCookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/',
      };

      if (AccessToken) {
        setCookie(event, 'cognito_access_token', AccessToken, {
          ...secureCookieOptions,
          maxAge: ExpiresIn || 3600,
        });
      }
      if (IdToken) {
        setCookie(event, 'cognito_id_token', IdToken, {
          ...secureCookieOptions,
          maxAge: ExpiresIn || 3600,
        });
      }
      if (RefreshToken) {
        setCookie(event, 'cognito_refresh_token', RefreshToken, {
          ...secureCookieOptions,
          maxAge: 30 * 24 * 60 * 60, // 30 days example
        });
      }
      
      return { success: true, message: 'Login successful.' };

    } else if (response.ChallengeName) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Login challenge presented, which is not handled by this basic login flow.',
        data: {
          challengeName: response.ChallengeName,
          session: response.Session,
        }
      });
    } else {
      throw createError({
        statusCode: 500,
        statusMessage: 'Authentication failed: No authentication result or challenge received.',
      });
    }
  } catch (error: unknown) {
    console.error('Cognito Login Error:', error);

    if (error instanceof NotAuthorizedException) {
      throw createError({
        statusCode: 401,
        statusMessage: error.message || 'Incorrect username or password.',
        data: { code: error.name }
      });
    } else if (error instanceof UserNotFoundException) {
      throw createError({
        statusCode: 404,
        statusMessage: error.message || 'User not found.',
        data: { code: error.name }
      });
    } else if (error instanceof UserNotConfirmedException) {
      throw createError({
        statusCode: 403,
        statusMessage: error.message || 'User account is not confirmed.',
        data: { code: error.name }
      });
    } else if (error instanceof PasswordResetRequiredException) {
      throw createError({
        statusCode: 400, // Or another appropriate code
        statusMessage: error.message || 'Password reset is required for this user.',
        data: { code: error.name }
      });
    } else if (error instanceof Error && error.message.includes("configured with secret but SECRET_HASH was not received")) {
       throw createError({
        statusCode: 400,
        statusMessage: "Client is configured with a secret, but SECRET_HASH was not correctly provided or calculated. Check server configuration if a client secret is used.",
        data: { code: 'MissingSecretHash' } // Custom code
      });
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: 'An unexpected error occurred during login.',
      data: { code: (error instanceof Error) ? error.name : 'UnknownError' }
    });
  }
});
