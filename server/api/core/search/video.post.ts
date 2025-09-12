// Video search - returns aggregated video results using threshold-based search

import { defineEventHandler, createError, readBody } from 'h3';
import type { H3Event } from 'h3';
import { z } from 'zod';
import { callSearchApi } from '../../../utils/searchApi';
import type {
  ResponseGroupedSearchResult } from '../../../utils/searchResults';
import {
  processSearchResults,
  SearchApiResultSchema,
} from '../../../utils/searchResults';

// const THRESHOLD_SCORE = 0.1; // Not used in basic search

const InputVideoSearchRequestSchema = z.object({
  video_id: z.string().min(1, 'Video ID is required'),
  limit: z.number().int().positive().max(10000).optional().default(1000),
  target_collection: z.string().optional(),
  include_vector: z.boolean().optional(),
  exclude_same_asset: z.boolean().optional(),
});

type InputVideoSearchRequest = z.infer<typeof InputVideoSearchRequestSchema>;

export default defineEventHandler(
  async (event: H3Event): Promise<{ success: boolean; data: ResponseGroupedSearchResult[] }> => {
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
    let validatedBody: InputVideoSearchRequest;
    try {
      validatedBody = InputVideoSearchRequestSchema.parse(body);
    } catch (err) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid request body',
        data: err instanceof z.ZodError ? err.errors : undefined,
      });
    }

    const startTime = Date.now();
    try {
      // Use search by ID with the new API
      const searchParams = new URLSearchParams({
        id: validatedBody.video_id,
        source_collection: 'user_frames',
        limit: validatedBody.limit.toString(),
        include_vector: (validatedBody.include_vector || false).toString(),
        exclude_same_asset: (validatedBody.exclude_same_asset !== false)
          .toString(), // default true
      });

      if (validatedBody.target_collection) {
        searchParams.append('target_collection', validatedBody.target_collection);
      }

      const searchApiResponse = await callSearchApi(
        event,
        `/search/by-id?${searchParams.toString()}`,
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

      const results = await processSearchResults(
        searchApiValidatedResponse,
        s3,
        startTime,
      );
      return { success: true, data: results };
    } catch (error: unknown) {
      console.error('Search error:', error);
      throw createError({
        statusCode: 500,
        statusMessage: 'Search failed',
      });
    }
  },
);
