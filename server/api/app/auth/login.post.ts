import {
  AuthFlowType,
  CognitoIdentityProviderClient,
  GetUserCommand,
  InitiateAuthCommand,
  NotAuthorizedException,
  PasswordResetRequiredException,
  UserNotConfirmedException,
  UserNotFoundException,
}                                                                from '@aws-sdk/client-cognito-identity-provider';
import type { H3Event }                                          from 'h3';
import { createError, defineEventHandler, readBody, setCookie, } from 'h3';
import { appDbClient }                                           from '~/server/database/client';
import { calculateSecretHash, parseIdTokenPayload }              from '~/server/utils/auth';

// In-memory cache for user lookups to avoid repeated database calls
interface UserCacheEntry {
  user: DbUser;
  lastAccessed: Date;
}

const userCache = new Map<string, UserCacheEntry>();
const CACHE_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

// Helper function to get user from cache or database
async function getUserFromCacheOrDb(cognitoSub: string): Promise<DbUser | null> {
  // Check cache first
  const cacheEntry = userCache.get(cognitoSub);
  if (cacheEntry
    && (Date.now() - cacheEntry.lastAccessed.getTime()) < CACHE_EXPIRY_MS) {
    return cacheEntry.user;
  }

  // If not in cache or expired, fetch from database
  const dbUser = await appDbClient.findOne<DbUser>('users', {
    cognito_sub: cognitoSub,
  });

  // Update cache if user exists
  if (dbUser) {
    userCache.set(cognitoSub, {
      user: dbUser,
      lastAccessed: new Date(),
    });
  }

  return dbUser;
}

// Helper function to update user in cache
function updateUserInCache(cognitoSub: string, user: DbUser): void {
  userCache.set(cognitoSub, {
    user,
    lastAccessed: new Date(),
  });
}

export default defineEventHandler(
  async (event: H3Event): Promise<AuthLoginRes> => {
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
    if (cognito.clientSecret === undefined) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Server configuration error: '
          + 'Client secret missing.',
      });
    }

    const body = await readBody(event);
    const { email, password } = body as {
      email: string;
      password: string;
    };

    if (
      !email
      || typeof email !== 'string'
      || !password
      || typeof password !== 'string'
    ) {
      throw createError({
        statusCode: 400,
        statusMessage:
          'Email and password are required and must be strings.',
      });
    }

    const cognitoClient = new CognitoIdentityProviderClient({
      region: cognito.region,
    });

    const authParams = {
      AuthFlow: AuthFlowType.USER_PASSWORD_AUTH,
      ClientId: cognito.clientId,
      AuthParameters: {
        USERNAME: email,
        PASSWORD: password,
      } as Record<string, string>,
    };

    if (cognito.clientSecret) {
      authParams.AuthParameters.SECRET_HASH = calculateSecretHash(
        email,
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
          RefreshToken,
          ExpiresIn,
        } = response.AuthenticationResult;

        if (!AccessToken || !IdToken) {
          throw createError({
            statusCode: 500,
            statusMessage:
              'Authentication successful but tokens are missing.',
          });
        }

        const idTokenPayload = parseIdTokenPayload(IdToken);
        const userId = idTokenPayload?.sub;
        if (!userId) {
          throw createError({
            statusCode: 500,
            statusMessage:
              'Authentication successful but failed to process '
              + 'user identity.',
          });
        }

        const getUserCommand = new GetUserCommand({ AccessToken });
        const userDetails = await cognitoClient.send(getUserCommand);
        const createdAt = userDetails.UserAttributes?.find(
          attr => attr.Name === 'created_at',
        )?.Value;
        const firstName = userDetails.UserAttributes?.find(
          attr => attr.Name === 'custom:firstName',
        )?.Value;
        const lastName = userDetails.UserAttributes?.find(
          attr => attr.Name === 'custom:lastName',
        )?.Value;
        const organization = userDetails.UserAttributes?.find(
          attr => attr.Name === 'custom:organization',
        )?.Value;

        // Sync user with local database (create if not exist)
        let dbUser: DbUser | null = null;
        try {
          // Check cache first, then database
          dbUser = await getUserFromCacheOrDb(userId);

          if (!dbUser) {
            // Create new user if not exists
            dbUser = await appDbClient.insert<DbUser>('users', {
              // Assume DB auto-generates id (UUID) if not provided
              organization_id: null,
              cognito_sub: userId,
              first_name: firstName || null,
              last_name: lastName || null,
              email,
              last_login: new Date(),
              created_at: createdAt ? new Date(createdAt) : new Date(),
            });

            // Update cache with new user
            updateUserInCache(userId, dbUser);
          } else {
            // Update last_login for existing user
            dbUser = await appDbClient.patch<DbUser>('users', 'id', dbUser.id, {
              last_login: new Date(),
            });

            // Update cache with updated user
            updateUserInCache(userId, dbUser);
          }
        } catch (dbError) {
          // Log but do not block authentication flow
          console.error('Failed to sync user with database:', dbError);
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
        if (RefreshToken) {
          setCookie(
            event,
            'oriane_refresh_token',
            RefreshToken,
            {
              ...secureCookieOptions,
              maxAge: 30 * 24 * 60 * 60,
            },
          );
        }

        return {
          success: true,
          message: 'Login successful.',
          data: {
            token: {
              accessToken: AccessToken,
              idToken: IdToken,
              refreshToken: RefreshToken || '',
              issuedAt: new Date(),
              expiresIn: ExpiresIn || 3600,
              expiresAt: new Date(
                Date.now() + (ExpiresIn || 3600) * 1000,
              ),
            },
            user: dbUser
              ? {
                  id: dbUser.id,
                  sub: dbUser.cognito_sub,
                  email: dbUser.email,
                  firstName: dbUser.first_name || undefined,
                  lastName: dbUser.last_name || undefined,
                  organization: organization || undefined,
                  organizationId: dbUser.organization_id || undefined,
                  createdAt: dbUser.created_at,
                }
              : {
                  id: userId,
                  sub: userId,
                  email,
                  firstName: firstName || undefined,
                  lastName: lastName || undefined,
                  organization: organization || undefined,
                  organizationId: undefined,
                  createdAt: createdAt ? new Date(createdAt) : null,
                },
          },
        };
      }

      if (response.ChallengeName) {
        const challengeName = response.ChallengeName;
        throw createError({
          statusCode: 400,
          statusMessage:
            challengeName === 'NEW_PASSWORD_REQUIRED'
              ? 'Password change is required for this user.'
              : 'Login challenge presented: '
                + `${challengeName}. This flow requires additional steps.`,
          data: {
            code: challengeName,
            session: response.Session,
            email,
          },
        });
      }

      throw createError({
        statusCode: 500,
        statusMessage:
          'Authentication failed: unexpected response from Cognito.',
      });
    } catch (error: unknown) {
      if ((error as { statusCode?: number })?.statusCode) throw error;
      if (error instanceof NotAuthorizedException) {
        throw createError({
          statusCode: 401,
          statusMessage:
            error.message || 'Incorrect email or password.',
          data: { code: error.name },
        });
      }
      if (error instanceof UserNotFoundException) {
        throw createError({
          statusCode: 404,
          statusMessage: error.message || 'User not found.',
          data: { code: error.name },
        });
      }
      if (error instanceof UserNotConfirmedException) {
        throw createError({
          statusCode: 403,
          statusMessage:
            error.message
            || 'User account is not confirmed. Please check your email.',
          data: { code: error.name, email },
        });
      }
      if (error instanceof PasswordResetRequiredException) {
        throw createError({
          statusCode: 400,
          statusMessage:
            error.message
            || 'Password reset is required for this user.',
          data: { code: error.name },
        });
      }
      if (
        error instanceof Error
        && error.name === 'ForceChangePasswordException'
      ) {
        throw createError({
          statusCode: 400,
          statusMessage:
            error.message
            || 'Password change is required for this user.',
          data: {
            code: error.name,
            session:
              (error as { $metadata?: { session?: string } })
                .$metadata?.session,
            email,
          },
        });
      }
      if (
        error instanceof Error
        && error.message.includes(
          'configured with secret but SECRET_HASH was not received',
        )
      ) {
        throw createError({
          statusCode: 400,
          statusMessage:
            'Client is configured with a secret, but SECRET_HASH was '
            + 'not correctly provided or calculated. Check configuration.',
          data: { code: 'MissingOrInvalidSecretHash' },
        });
      }
      if (
        error instanceof Error
        && error.message.includes('NEW_PASSWORD_REQUIRED')
      ) {
        throw createError({
          statusCode: 400,
          statusMessage:
            'Password change is required for this user.',
          data: {
            code: 'NEW_PASSWORD_REQUIRED',
            session:
              (error as { $metadata?: { session?: string } })
                .$metadata?.session,
            email,
          },
        });
      }

      const errorMessage
        = error instanceof Error && error.message
          ? error.message
          : 'An unexpected error occurred during login.';

      throw createError({
        statusCode: 500,
        statusMessage: errorMessage,
        data: {
          code: error instanceof Error ? error.name : 'UnknownError',
        },
      });
    }
  },
);
