import { defineEventHandler, createError, getRouterParam } from 'h3';
import type { H3Event } from 'h3';
import { dbClient } from '~/server/database/client';

export default defineEventHandler(async (event: H3Event) => {
  try {
    const userId = event.context.auth.user.id;
    const keyId = getRouterParam(event, 'id');

    if (!keyId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'API key ID is required',
      });
    }

    // Get the key and verify it belongs to the user
    const key = await dbClient.findOne('api_keys', {
      id: keyId,
      user_id: userId,
    });

    if (!key) {
      throw createError({
        statusCode: 404,
        statusMessage: 'API key not found',
      });
    }

    // Return key information without the secret
    return {
      success: true,
      data: {
        id: key.id,
        identifier: key.identifier,
        name: key.name,
        disabled: key.disabled,
        revoked: key.revoked,
        expires_at: key.expires_at,
        last_used: key.last_used,
        created_at: key.created_at,
      },
    };
  } catch (error) {
    console.error('Error fetching API key:', error);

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
