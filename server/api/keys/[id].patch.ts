import { dbClient } from '~/server/database/client';
import { requireUserSession } from '~/server/middleware/auth';

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event);
  const id = getRouterParam(event, 'id');

  // Get the request body
  const body = await readBody(event);
  if (typeof body.disabled !== 'boolean') {
    throw createError({
      statusCode: 400,
      message: 'Invalid request body',
    });
  }

  // Verify the key belongs to the user
  const key = await dbClient.findOne<{ userId: string }>('ApiKeys', { id });
  if (!key || key.userId !== session.user.id) {
    throw createError({
      statusCode: 404,
      message: 'API key not found',
    });
  }

  // Update the key
  const updated = await dbClient.patch<{
    id: string;
    disabled: boolean;
    lastUsed: string | null;
  }>('ApiKeys', 'id', id, {
    disabled: body.disabled,
  });

  return {
    id: updated.id,
    disabled: updated.disabled,
    lastUsed: updated.lastUsed,
  };
});
