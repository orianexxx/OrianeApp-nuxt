import { dbClient } from '~/server/database/client';
import { requireUserSession } from '~/server/middleware/auth';

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event);
  const id = getRouterParam(event, 'id');

  // Verify the key belongs to the user
  const key = await dbClient.findOne<{ userId: string }>('ApiKeys', { id });
  if (!key || key.userId !== session.user.id) {
    throw createError({
      statusCode: 404,
      message: 'API key not found',
    });
  }

  // Delete the key
  await dbClient.remove('ApiKeys', 'id', id);

  return { success: true };
});
