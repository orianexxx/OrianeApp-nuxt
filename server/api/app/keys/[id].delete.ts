import { appDbClient } from '~/server/database/client';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');
  try {
    const key = await appDbClient.findOne<ApiKey>('api_keys', { id });
    if (!key) {
      throw createError({
        statusCode: 404,
        message: 'API key not found',
      });
    }
    await appDbClient.remove('api_keys', 'id', id);
  } catch (error) {
    console.error(error);
    throw createError({
      statusCode: 500,
      message: 'Failed to delete API key',
    });
  }
  return { success: true };
});
