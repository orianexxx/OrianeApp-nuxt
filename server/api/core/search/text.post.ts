import { defineEventHandler, readBody, createError } from 'h3';
import type { H3Event } from 'h3';
import { z } from 'zod';

// Request schema based on the API specification
const TextSearchRequestSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  limit: z.number().int().positive().max(100).optional().default(50),
});

// Response schema based on the API specification
const SearchResultSchema = z.object({
  id: z.string(),
  score: z.number(),
  payload: z.record(z.unknown()),
});

type TextSearchRequest = z.infer<typeof TextSearchRequestSchema>;
type SearchResult = z.infer<typeof SearchResultSchema>;

// Grouped response schema
type GroupedSearchResult = {
  video_id: string;
  avg_score: number;
  max_score: number;
  frames: SearchResult[];
  responsed_in: number;
};

export default defineEventHandler(
  async (event: H3Event): Promise<GroupedSearchResult[]> => {
    const runtimeConfig = useRuntimeConfig(event);
    const searchApiUrl = runtimeConfig.searchApiUrl;
    const searchApiKey = runtimeConfig.searchApiKey;

    console.log('searchApiUrl', searchApiUrl);
    console.log('searchApiKey configured:', !!searchApiKey);
    console.log('searchApiKey length:', searchApiKey?.length || 0);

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

    // Parse and validate request body
    const body = await readBody(event);

    let validatedBody: TextSearchRequest;
    try {
      validatedBody = TextSearchRequestSchema.parse(body);
    } catch (error) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid request body',
        data: error instanceof z.ZodError ? error.errors : undefined,
      });
    }

    const startTime = Date.now();

    try {
      // Make request to external search API
      const response = await $fetch<SearchResult[]>(
        `${searchApiUrl}/search-by/text/`, {
          method: 'POST',
headers: {
            'Content-Type': 'application/json',
            'X-API-Key': searchApiKey,
          },
          body: {
            prompt: validatedBody.prompt,
            limit: validatedBody.limit,
          },
        });

      // Validate the response structure using Zod.
      // This also ensures type-safety at runtime.
      const validatedResponse = z
        .array(SearchResultSchema)
        .parse(response);

      const endTime = Date.now();
      const responseTime = (endTime - startTime) / 1000; // Convert to seconds

      // Group results by video_id (platform/video_code)
      const groupedResults = new Map<string, SearchResult[]>();
      
      for (const result of validatedResponse) {
        const payload = result.payload as {
          platform: string;
          video_code: string;
          [key: string]: unknown;
        };
        
        const videoId = `${payload.platform}/${payload.video_code}`;
        
        if (!groupedResults.has(videoId)) {
          groupedResults.set(videoId, []);
        }
        
        groupedResults.get(videoId)!.push(result);
      }

      // Transform grouped results into the desired format
      const transformedResults: GroupedSearchResult[] = Array.from(groupedResults.entries()).map(([videoId, frames]) => {
        // Sort frames by score (descending)
        const sortedFrames = frames.sort((a, b) => b.score - a.score);
        
        // Calculate statistics
        const scores = frames.map(frame => frame.score);
        const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
        const maxScore = Math.max(...scores);
        
        return {
          video_id: videoId,
          avg_score: avgScore,
          max_score: maxScore,
          frames: sortedFrames,
          responsed_in: responseTime,
        };
      });

      // Sort videos by their max_score (descending)
      transformedResults.sort((a, b) => b.max_score - a.max_score);

      return transformedResults;
    } catch (error: unknown) {
      console.error('Search API error:', error);

      // Handle different types of errors from the external API
      if ((error as { status?: number }).status === 422) {
        throw createError({
          statusCode: 422,
          statusMessage: 'Validation error from search API',
          data: (error as { data?: unknown }).data,
        });
      }

      throw createError({
        statusCode: (error as { status?: number }).status || 500,
        statusMessage: (error as { statusText?: string }).statusText
          || 'Failed to search content',
      });
    }
  },
);
