// proxies text search to external search API; accepts prompt and optional limit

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

  // Body validation
  const body = await readBody(event);
  const prompt = (body?.prompt ?? '').toString();
  const limit = body?.limit as number | undefined;

  if (!prompt) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid request body',
    });
  }

  const response = await callSearchApi(event, '/search-by/text/', {
    method: 'POST',
    body: { prompt, limit },
    headers: { 'Content-Type': 'application/json' },
  });

  return {
    success: true,
    data: response,
  };
});
