// proxies image search to external search API using user_id and image_id

import { defineEventHandler, createError, readBody } from 'h3';
import type { H3Event } from 'h3';
import { callSearchApi } from '~/server/utils/searchApi';

export default defineEventHandler(async (event: H3Event) => {
  // Method guard
  if (event.method !== 'POST') {
    throw createError({
      statusCode: 405,
      statusMessage: 'Method not allowed. Only POST is supported.',
    });
  }

  // Auth guard
  const userId = event.context.auth?.user?.id as string | undefined;
  if (!userId) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Authentication required',
    });
  }

  // Body validation
  const body = await readBody(event);
  const image_id = (body?.image_id ?? '').toString();
  const limit = body?.limit as number | undefined;

  if (!image_id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid request body',
    });
  }

  const response = await callSearchApi(event, '/search-by-user-content/user-image', {
    method: 'POST',
    body: { user_id: userId, image_id, limit },
    headers: { 'Content-Type': 'application/json' },
  });

  return {
    success: true,
    data: response,
  };
});
