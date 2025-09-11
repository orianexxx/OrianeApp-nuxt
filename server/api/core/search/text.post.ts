// Text search - supports both prompt-based and ID-based searches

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

  // Body validation
  const body = await readBody(event);
  const prompt = (body?.prompt ?? '').toString();
  const text_id = (body?.text_id ?? '').toString();
  const limit = body?.limit as number | undefined;

  // Support both prompt-based and ID-based searches
  if (!prompt && !text_id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid request body - either prompt or text_id is required',
    });
  }

  let response;

  if (text_id) {
    // ID-based search using /search/by-id
    const target_collection = body?.target_collection as string | undefined;
    const include_vector = body?.include_vector as boolean | undefined;
    const exclude_same_asset = body?.exclude_same_asset as boolean | undefined;

    // Build query parameters for /search/by-id
    const searchParams = new URLSearchParams({
      id: text_id,
      source_collection: 'user_texts',
      limit: (limit || 10).toString(),
      include_vector: (include_vector || false).toString(),
      exclude_same_asset: (exclude_same_asset !== false).toString(), // default true
    });

    if (target_collection) {
      searchParams.append('target_collection', target_collection);
    }

    response = await callSearchApi(event, `/search/by-id?${searchParams.toString()}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
  } else {
    // Prompt-based search using the original endpoint
    response = await callSearchApi(event, '/search-by/text', {
      method: 'POST',
      body: { prompt, limit },
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return {
    success: true,
    data: response,
  };
});
