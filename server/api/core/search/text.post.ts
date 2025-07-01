import { defineEventHandler, readBody, createError } from 'h3';
import type { H3Event } from 'h3';
import { z } from 'zod';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const TextSearchRequestSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  limit: z.number().int().positive().max(100).optional().default(50),
});

const SearchResultSchema = z.object({
  id: z.string(),
  score: z.number(),
  payload: z.record(z.unknown()),
});

type TextSearchRequest = z.infer<typeof TextSearchRequestSchema>;
type SearchResult = z.infer<typeof SearchResultSchema>;

// Frame with S3 paths
type FrameWithPaths = SearchResult & {
  frame_path: string;
};

// Grouped response schema
type GroupedSearchResult = {
  video_id: string;
  avg_score: number;
  max_score: number;
  video_path: string;
  frames: FrameWithPaths[];
  responsed_in: number;
};

export default defineEventHandler(
  async (event: H3Event): Promise<GroupedSearchResult[]> => {
    const runtimeConfig = useRuntimeConfig(event);
    const searchApiUrl = runtimeConfig.searchApiUrl;
    const searchApiKey = runtimeConfig.searchApiKey;

    // S3 configuration
    const { s3 } = runtimeConfig;

    if (!s3?.bucket || !s3?.region || !s3?.accessKeyId || !s3?.secretAccessKey) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Server configuration error – S3 credentials missing',
      });
    }

    const s3Client = new S3Client({
      region: s3.region,
      credentials: {
        accessKeyId: s3.accessKeyId,
        secretAccessKey: s3.secretAccessKey,
      },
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
      const transformedResults: Promise<GroupedSearchResult>[] = Array.from(
        groupedResults.entries(),
      ).map(async ([videoId, frames]) => {
        // Sort frames by score (descending)
        const sortedFrames = frames.sort((a, b) => b.score - a.score);

        // Calculate statistics
        const scores = frames.map(frame => frame.score);
        const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
        const maxScore = Math.max(...scores);

        // Extract platform and video_code from video_id
        const [platform, videoCode] = videoId.split('/');

        // Generate presigned S3 URL for video
        const videoCmd = new GetObjectCommand({
          Bucket: s3.bucket,
          Key: `${platform}/${videoCode}/video.mp4`,
          ResponseContentType: 'video/mp4',
        });
        const videoPath = await getSignedUrl(s3Client, videoCmd, { expiresIn: 3600 });

        // Add frame paths to each frame with presigned URLs
        const framesWithPaths: FrameWithPaths[] = await Promise.all(
          sortedFrames.map(async (frame) => {
            const payload = frame.payload as {
              platform: string;
              video_code: string;
              frame_number: number;
              frame_second: number;
              path: string;
              [key: string]: unknown;
            };

            // Generate presigned S3 URL for frame
            // Use the original path from the payload which has the exact filename
            const frameKey = payload.path;
            const frameCmd = new GetObjectCommand({
              Bucket: 'oriane-frames',
              Key: frameKey,
              ResponseContentType: 'image/png',
            });
            const framePath = await getSignedUrl(
              s3Client,
              frameCmd,
              { expiresIn: 3600 },
            );

            return {
              ...frame,
              frame_path: framePath,
            };
          }),
        );

        return {
          video_id: videoId,
          avg_score: avgScore,
          max_score: maxScore,
          video_path: videoPath,
          frames: framesWithPaths,
          responsed_in: responseTime,
        };
      });

      // Sort videos by their max_score (descending)
      const sortedResults = await Promise.all(transformedResults);
      sortedResults.sort((a, b) => b.max_score - a.max_score);

      return sortedResults;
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
