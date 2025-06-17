import {
  CognitoIdentityProviderClient,
  GetUserCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import { defineEventHandler, createError, getHeader } from 'h3';
import type { H3Event } from 'h3';

export default defineEventHandler(async (event: H3Event): Promise<boolean> => {
  const runtimeConfig = useRuntimeConfig(event);
  const { cognito } = runtimeConfig;

  if (!cognito || !cognito.region) {
    console.error('Cognito configuration is missing or incomplete.');
    throw createError({
      statusCode: 500,
      statusMessage: 'Server configuration error.',
    });
  }

  const authHeader = getHeader(event, 'authorization');

  const accessToken = authHeader?.startsWith('Bearer ')
    ? authHeader.substring(7)
    : authHeader;

  if (!accessToken || typeof accessToken !== 'string') {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized: No access token',
    });
  }

  const cognitoClient = new CognitoIdentityProviderClient({
    region: cognito.region,
  });

  try {
    const getUserCommand = new GetUserCommand({
      AccessToken: accessToken,
    });

    await cognitoClient.send(getUserCommand);
    return true;
  } catch (error: unknown) {
    console.error('Token Validation Error:', error);
    return false;
  }
});
