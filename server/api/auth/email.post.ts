import {
  CognitoIdentityProviderClient,
  ListUsersCommand,
  type ListUsersCommandInput,
} from '@aws-sdk/client-cognito-identity-provider';
import { defineEventHandler, readBody, createError } from 'h3';
import type { H3Event } from 'h3';

export default defineEventHandler(async (event: H3Event) => {
  const runtimeConfig = useRuntimeConfig(event);
  const { cognito } = runtimeConfig;

  if (!cognito || !cognito.region || !cognito.userPoolId) {
    console.error('Cognito configuration is missing User Pool ID or region.');
    throw createError({
      statusCode: 500,
      statusMessage: 'Server configuration error.',
    });
  }

  const body = await readBody(event);
  const { email } = body;

  if (!email || typeof email !== 'string') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email is required and must be a string.',
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid email format.',
    });
  }

  const cognitoClient = new CognitoIdentityProviderClient({
    region: cognito.region,
  });

  const params: ListUsersCommandInput = {
    UserPoolId: cognito.userPoolId,
    Filter: `email = "${email}"`,
    Limit: 1,
  };

  try {
    const command = new ListUsersCommand(params);
    const response = await cognitoClient.send(command);

    let exists = false;
    if (response.Users && response.Users.length > 0) {
      exists = true;
    }
    let isConfirmed = false;
    if (exists && response?.Users?.[0]?.UserStatus === 'CONFIRMED') {
      isConfirmed = true;
    }

    return { exists, isConfirmed };
  }
  catch (error: unknown) {
    console.error('Cognito ListUsers Error:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'An error occurred while checking email existence.',
      data: { code: (error instanceof Error) ? error.name : 'UnknownCognitoError' },
    });
  }
});
