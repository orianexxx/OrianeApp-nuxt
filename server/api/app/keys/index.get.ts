import type { H3Event }                    from 'h3';
import { createError, defineEventHandler } from 'h3';
import { appDbClient }                     from '~/server/database/client';

export default defineEventHandler(async (event: H3Event): Promise<ApiKeysResponse> => {
  try {
    const userId = event.context.auth.user.id;

    const keys = await appDbClient.find('api_keys', {
      user_id: userId,
    });

    return {
      success: true,
      data: keys.map(key => ({
        id: key.id,
        identifier: key.identifier,
        name: key.name,
        disabled: key.disabled,
        revoked: key.revoked,
        expiresAt: key.expires_at,
        lastUsed: key.last_used,
        createdAt: key.created_at,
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
