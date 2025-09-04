import { randomBytes }                                from 'crypto';
import type { H3Event }                               from 'h3';
import { createError, defineEventHandler, readBody, } from 'h3';
import { appDbClient }                                from '~/server/database/client';
import { encrypt }                                    from '~/server/utils/crypt';

export default defineEventHandler(async (
  event: H3Event,
): Promise<CreateKeyResponse> => {
  try {
    const userId = event.context.auth.user.id;
    const body = await readBody<CreateKeyRequestBody>(event);

    const identifier = randomBytes(32).toString('hex');
    const secret = randomBytes(48).toString('hex');

    const secretHash = encrypt(secret);

    let expiresAt: Date | null = null;
    if (typeof body.expires_in_days === 'number' && body.expires_in_days > 0) {
      const msPerDay = 24 * 60 * 60 * 1000;
      expiresAt = new Date(Date.now() + body.expires_in_days * msPerDay);
    }

    const key = await appDbClient.insert('api_keys', {
      user_id: userId,
      identifier,
      secret_hash: secretHash,
      name: body.name,
      expires_at: expiresAt,
    });

    return {
      success: true,
      data: {
        id: key.id,
        identifier,
        secret,
        name: key.name,
        expiresAt: key.expires_at,
        createdAt: key.created_at,
      },
    };
  } catch (error) {
    console.error('Error creating API key:', error);

    if (error instanceof Error) {
      const apiError = error as { statusCode?: number };
      throw createError({
        statusCode: apiError.statusCode || 500,
        statusMessage: error.message,
      });
    }
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error',
    });
  }
});
