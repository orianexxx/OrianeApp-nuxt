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
    body?: unknown;
    headers?: Record<string, string>;
  } = {},
): Promise<unknown> {
  const runtimeConfig = useRuntimeConfig(event);
  const searchApiUrl = runtimeConfig.searchApiUrl;
  const searchApiKey = runtimeConfig.searchApiKey;

  // Debug logging for configuration
  console.log('Search API configuration:', {
    hasSearchApiUrl: !!searchApiUrl,
    hasSearchApiKey: !!searchApiKey,
    searchApiUrl: searchApiUrl ? `${searchApiUrl.substring(0, 20)}...` : 'undefined',
    searchApiKey: searchApiKey ? `${searchApiKey.substring(0, 10)}...` : 'undefined',
  });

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
    // Log the request details for debugging
    console.log('Search API request:', {
      url,
      method: options.method || 'GET',
      headers: Object.keys(headers),
      hasBody: !!options.body,
      bodyType: options.body ? typeof options.body : 'none',
    });

    const response = await $fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body as BodyInit | Record<string, unknown> | null | undefined,
    });

    return response;
  } catch (error: unknown) {
    const fetchError = error as {
      status?: number;
      statusText?: string;
      message?: string;
      data?: unknown;
    };

    console.error('Search API error:', {
      url,
      method: options.method || 'GET',
      status: fetchError.status,
      statusText: fetchError.statusText,
      message: fetchError.message,
      data: fetchError.data,
    });

    // Log the full error structure for debugging
    console.error(
      'Full Search API error structure:',
      JSON.stringify(fetchError, null, 2),
    );

    // Use the reusable error handler
    handleApiError({
      status: fetchError.status || 500,
      data: fetchError.data,
    }, 'Search API');
  }
}
