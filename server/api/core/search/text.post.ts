// Text search - returns aggregated video results with threshold support

import { defineEventHandler, createError, readBody } from 'h3';
import type { H3Event } from 'h3';
import { z } from 'zod';
import { callSearchApi } from '../../../utils/searchApi';
import {
  processSearchResults,
  type ResponseGroupedSearchResult,
  SearchApiResultSchema,
} from '../../../utils/searchResults';

// const THRESHOLD_SCORE = 0.1; // Not used in basic search
const SEARCH_LIMIT = 1000;
const SEARCH_MAX_LIMIT = 10_000;

const InputTextSearchRequestSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  limit: z.number().int().positive().max(SEARCH_MAX_LIMIT)
    .optional().default(SEARCH_LIMIT),
});

type InputTextSearchRequest = z.infer<typeof InputTextSearchRequestSchema>;

export default defineEventHandler(
  async (event: H3Event): Promise<{
    success: boolean;
    data: ResponseGroupedSearchResult[];
  }> => {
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

    const runtimeConfig = useRuntimeConfig(event);
    const { s3 } = runtimeConfig;

    if (!s3?.videos || !s3?.frames || !s3.handles || !s3?.region
      || !s3?.accessKeyId || !s3?.secretAccessKey) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Server configuration error – S3 credentials missing',
      });
    }

    // Parse and validate request body
    const body = await readBody(event);
    let validatedBody: InputTextSearchRequest;
    try {
      validatedBody = InputTextSearchRequestSchema.parse(body);
    } catch (err) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid request body',
        data: err instanceof z.ZodError ? err.errors : undefined,
      });
    }

    const startTime = Date.now();
    try {
      // Try basic text search first
      const searchParams = new URLSearchParams({
        prompt: validatedBody.prompt,
        limit: validatedBody.limit.toString(),
      });

      console.log('Making search API call to:',
        `/search/by-text?${searchParams.toString()}`);

      const searchApiResponse = await callSearchApi(
        event,
        `/search/by-text?${searchParams.toString()}`,
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        },
      );

      console.log('Search API response:', searchApiResponse);

      // Handle the response format from the search API
      let searchResults: unknown[] = [];
      if (Array.isArray(searchApiResponse)) {
        searchResults = searchApiResponse;
      } else if (searchApiResponse && typeof searchApiResponse === 'object'
        && 'hits' in searchApiResponse) {
        searchResults = (searchApiResponse as { hits?: unknown[] }).hits || [];
      }

      const searchApiValidatedResponse = z
        .array(SearchApiResultSchema)
        .parse(searchResults);

      console.log('Processing search results, count:',
        searchApiValidatedResponse.length);

      const results = await processSearchResults(
        searchApiValidatedResponse,
        s3,
        startTime,
      );

      console.log('Processed results count:', results.length);
      return {
        success: true,
        data: results,
      };
    } catch (error: unknown) {
      console.error('Search error details:', {
        error,
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });

      // Return detailed error for debugging
      throw createError({
        statusCode: 500,
        statusMessage: 'Search failed',
        data: {
          originalError: error instanceof Error ? error.message : String(error),
          errorType: error?.constructor?.name,
          stack: error instanceof Error ? error.stack : undefined,
        },
      });
    }
  },
);
