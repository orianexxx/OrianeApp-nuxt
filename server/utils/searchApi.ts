import { createError } from 'h3';
import type { H3Event } from 'h3';
import { cleanUrl } from '~/utils';
import { handleApiError } from '~/server/utils/handleApiError';

export interface SearchApiConfig {
  baseUrl: string;
  apiKey: string;
}

export async function callSearchApi(
  event: H3Event,
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    body?: any;
    headers?: Record<string, string>;
  } = {}
): Promise<any> {
  const runtimeConfig = useRuntimeConfig(event);
  const searchApiUrl = runtimeConfig.searchApiUrl;
  const searchApiKey = runtimeConfig.searchApiKey;

  if (!searchApiUrl) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Search API URL not configured',
    });
  }

  if (!searchApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Search API key not configured',
    });
  }

  const url = cleanUrl(`${searchApiUrl}${path}`);
  const headers = {
    'X-API-Key': searchApiKey,
    ...options.headers,
  };

  try {
    const response = await $fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body,
    });

    return response;
  } catch (error: any) {
    console.error('Search API error:', error);
    
    // Use the reusable error handler
    handleApiError({
      status: error.status || 500,
      data: error.data
    }, 'Search API');
  }
}
