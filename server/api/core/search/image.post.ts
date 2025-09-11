// Image search using SEARCH_API /search/by-id endpoint

import { defineEventHandler, createError, readBody } from 'h3';
import type { H3Event } from 'h3';
import { callSearchApi } from '../../../utils/searchApi';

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
  const target_collection = body?.target_collection as string | undefined;
  const include_vector = body?.include_vector as boolean | undefined;
  const exclude_same_asset = body?.exclude_same_asset as boolean | undefined;

  if (!image_id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid request body',
    });
  }

  // Build query parameters for /search/by-id
  const searchParams = new URLSearchParams({
    id: image_id,
    source_collection: 'user_images',
    limit: (limit || 10).toString(),
    include_vector: (include_vector || false).toString(),
    exclude_same_asset: (exclude_same_asset !== false).toString(), // default true
  });

  if (target_collection) {
    searchParams.append('target_collection', target_collection);
  }

  const response = await callSearchApi(event, `/search/by-id?${searchParams.toString()}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  return {
    success: true,
    data: response,
  };
});
