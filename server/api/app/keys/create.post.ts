import { randomBytes } from 'crypto';
import type { H3Event } from 'h3';
import { defineEventHandler, createError, readBody } from 'h3';
import { dbClient } from '~/server/database/client';
import { encrypt } from '~/server/utils/crypt';

export default defineEventHandler(async (
  event: H3Event,
): Promise<CreateKeyResponse> => {
  try {
    const userId = event.context.auth.user.id;
    const body = await readBody<CreateKeyRequestBody>(event);

    // Generate a unique identifier (32 bytes = 64 hex chars)
    const identifier = randomBytes(32).toString('hex');

    // Generate a secret (48 bytes = 96 hex chars)
    const secret = randomBytes(48).toString('hex');

    // Encrypt the secret before storing
    const secretHash = encrypt(secret);

    // Server-side calculation of expiration date.
    let expiresAt: Date | null = null;
    if (typeof body.expires_in_days === 'number' && body.expires_in_days > 0) {
      const msPerDay = 24 * 60 * 60 * 1000;
      expiresAt = new Date(Date.now() + body.expires_in_days * msPerDay);
    }

    // Create the API key record
    const key = await dbClient.insert('api_keys', {
      user_id: userId,
      identifier,
      secret_hash: secretHash,
      name: body.name,
      expires_at: expiresAt,
    });

    // Return the key details (only return the secret once)
    return {
      success: true,
      data: {
        id: key.id,
        identifier,
        secret, // Only returned once during creation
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
