import { defineEventHandler, createError } from 'h3';
import type { H3Event } from 'h3';
import { dbClient } from '~/server/database/client';

export default defineEventHandler(async (event: H3Event) => {
  try {
    const userId = event.context.auth.user.id;

    // Get all keys for the user
    const keys = await dbClient.find('api_keys', {
      user_id: userId,
    });

    // Return key information without secrets
    return {
      success: true,
      data: keys.map(key => ({
        id: key.id,
        identifier: key.identifier,
        name: key.name,
        disabled: key.disabled,
        revoked: key.revoked,
        expires_at: key.expires_at,
        last_used: key.last_used,
        created_at: key.created_at,
      })),
    };
  } catch (error) {
    console.error('Error fetching API keys:', error);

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
