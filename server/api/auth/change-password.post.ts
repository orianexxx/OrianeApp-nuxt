import { createHmac } from 'crypto';
import {
  CognitoIdentityProviderClient,
  RespondToAuthChallengeCommand,
  ChallengeNameType,
  NotAuthorizedException,
  InvalidPasswordException,
} from '@aws-sdk/client-cognito-identity-provider';
import { defineEventHandler, readBody, createError } from 'h3';
import type { H3Event } from 'h3';

/* ── utils ──────────────────────────────────────────────────────────────── */

function calculateSecretHash(
  username: string,
  clientId: string,
  clientSecret: string,
): string {
  const hmac = createHmac('sha256', clientSecret);
  hmac.update(username + clientId);
  return hmac.digest('base64');
}

/* ── endpoint ───────────────────────────────────────────────────────────── */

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
  const { session, email, newPassword } = body as {
    session: string;
    email: string;
    newPassword: string;
  };

  if (!session || !email || !newPassword) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Session, email, and new password are required.',
    });
  }

  const cognitoClient = new CognitoIdentityProviderClient({
    region: cognito.region,
  });

  /* build challenge request */
  const challenge = {
    ChallengeName: ChallengeNameType.NEW_PASSWORD_REQUIRED,
    ClientId: cognito.clientId,
    Session: session,
    ChallengeResponses: {
      USERNAME: email,
      NEW_PASSWORD: newPassword,
    } as Record<string, string>,
  };

  if (cognito.clientSecret) {
    challenge.ChallengeResponses.SECRET_HASH = calculateSecretHash(
      email,
      cognito.clientId,
      cognito.clientSecret,
    );
  }

  try {
    const cmd = new RespondToAuthChallengeCommand(challenge);
    const response = await cognitoClient.send(cmd);

    if (response.AuthenticationResult) {
      return {
        success: true,
        message: 'Password changed successfully.',
      };
    }

    throw createError({
      statusCode: 400,
      statusMessage: 'Failed to change password.',
    });
  } catch (error: unknown) {
    if ((error as { statusCode?: number })?.statusCode) throw error;

    if (error instanceof InvalidPasswordException) {
      throw createError({
        statusCode: 400,
        statusMessage: error.message || 'Password policy violation.',
      });
    }
    if (error instanceof NotAuthorizedException) {
      throw createError({
        statusCode: 401,
        statusMessage: error.message || 'Incorrect session or secret hash.',
      });
    }

    const msg = error instanceof Error && error.message
      ? error.message
      : 'Unexpected error while changing password.';
    throw createError({
      statusCode: 500,
      statusMessage: msg,
    });
  }
});
