// authenticated user through bearer token
// forwards text payload to external search API for ingestion under the current user
// returns the upstream response wrapped in a success object

import { defineEventHandler, createError, readBody } from 'h3';
import type { H3Event } from 'h3';
import { callSearchApi } from '~/server/utils/searchApi';

export default defineEventHandler(async (event: H3Event) => {
  try {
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

    // Read and validate body
    let body: any = {};
    try {
      body = await readBody(event);
    } catch {
      body = {};
    }

    const text = (body?.text ?? '').toString();
    if (!text || text.trim().length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid request body',
      });
    }

    const response = await callSearchApi(event, `/add-content/text/${userId}`, {
      method: 'POST',
      body: { text },
      headers: { 'Content-Type': 'application/json' },
    });

    return {
      success: true,
      data: response,
    };
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error as any;
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error',
    });
  }
});
