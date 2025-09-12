// Debug endpoint to test search API calls

import { defineEventHandler, readBody } from 'h3';
import type { H3Event } from 'h3';
import { callSearchApi } from '../../utils/searchApi';

export default defineEventHandler(async (event: H3Event) => {
  const body = await readBody(event);
  const { prompt = 'dog' } = body;

  try {
    console.log('Testing search API call with prompt:', prompt);

    // Test basic search endpoint
    const searchParams = new URLSearchParams({
      prompt,
      limit: '10',
    });

    console.log('Making search API call to:', `/search/by-text?${searchParams.toString()}`);

    const response = await callSearchApi(
      event,
      `/search/by-text?${searchParams.toString()}`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      },
    );

    console.log('Search API response type:', typeof response);
    console.log('Search API response length:', Array.isArray(response) ? response.length : 'not array');
    console.log('Search API response sample:', Array.isArray(response) ? response[0] : response);

    return {
      success: true,
      response,
      responseType: typeof response,
      isArray: Array.isArray(response),
      length: Array.isArray(response) ? response.length : 0,
    };
  } catch (error) {
    console.error('Search API debug error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    };
  }
});


