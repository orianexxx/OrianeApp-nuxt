import { dbClient } from '~/server/database/client';
import type { ApiKey } from '~/server/database/interface';

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id');

  const key = await dbClient.findOne<ApiKey>('ApiKeys', { id });
  if (!key) {
    throw createError({
      statusCode: 404,
      message: 'API key not found',
    });
  }

  await dbClient.remove('ApiKeys', 'id', id);

  return { success: true };
});
