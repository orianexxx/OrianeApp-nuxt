import { dbClient } from '~/server/database/client';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');

  const key = await dbClient.findOne<ApiKey>('api_keys', { id });
  if (!key) {
    throw createError({
      statusCode: 404,
      message: 'API key not found',
    });
  }

  await dbClient.remove('api_keys', 'id', id);

  return { success: true };
});
