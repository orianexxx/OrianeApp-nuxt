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

    // Verify the key belongs to the user before deleting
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

    // Delete the key
    await dbClient.remove('api_keys', 'id', keyId);

    return {
      success: true,
      message: 'API key deleted successfully',
    };
  } catch (error) {
    console.error('Error deleting API key:', error);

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
