import { defineEventHandler, readBody, createError } from 'h3';
import type { H3Event } from 'h3';
import { z } from 'zod';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { cleanUrl } from '~/utils';
import { handleApiError } from '~/server/utils/handleApiError';

const THRESHOLD_SCORE = 0.3;
const SEARCH_LIMIT = 200;
const SEARCH_MAX_LIMIT = 1_000;

const ImageSearchRequestSchema = z.object({
  user_id: z.string().min(1, 'User ID is required'),
  image_id: z.string().min(1, 'Image ID is required'),
  limit: z.number().int().positive().max(SEARCH_MAX_LIMIT)
    .optional().default(SEARCH_LIMIT),
});

const SearchResultSchema = z.object({
  id: z.string(),
  score: z.number(),
  payload: z.record(z.unknown()),
});

type ImageSearchRequest = z.infer<typeof ImageSearchRequestSchema>;
type SearchResult = z.infer<typeof SearchResultSchema>;

// Frame with S3 paths
interface FrameWithPaths extends SearchResult {
  frame_path: string;
}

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
    // Authentication guard - check if user is authenticated
    if (!event.context.auth) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized: Authentication required',
      });
    }

    const runtimeConfig = useRuntimeConfig(event);
    const searchApiUrl = runtimeConfig.searchApiUrl;
    const searchApiKey = runtimeConfig.searchApiKey;

    // S3 configuration
    const { s3 } = runtimeConfig;
    if (!s3?.videos || !s3?.frames || !s3?.region
      || !s3?.accessKeyId || !s3?.secretAccessKey) {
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
    let validatedBody: ImageSearchRequest;
    try {
      validatedBody = ImageSearchRequestSchema.parse(body);
    } catch (err) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid request body',
        data: err instanceof z.ZodError ? err.errors : undefined,
      });
    }

    const startTime = Date.now();
    try {
      // Progressive search: try increasing limits until we find frames above threshold
      let validatedResponse: SearchResult[] = [];
      let framesAboveThreshold: SearchResult[] = [];
      const iterations = Math.ceil(SEARCH_MAX_LIMIT / SEARCH_LIMIT);

      for (let i = 1; i <= iterations; i++) {
        const searchLimit = SEARCH_LIMIT * i;
        // Call external search API for image search
        const response = await $fetch<SearchResult[]>(
          cleanUrl(`${searchApiUrl}/search-by-user-content/user-image`),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-API-Key': searchApiKey,
            },
            body: {
              user_id: validatedBody.user_id,
              image_id: validatedBody.image_id,
              limit: searchLimit,
            },
          },
        );

        validatedResponse = z
          .array(SearchResultSchema)
          .parse(response);

        // Filter frames above threshold
        framesAboveThreshold = validatedResponse.filter(
          frame => frame.score >= THRESHOLD_SCORE,
        );

        // If we found frames above threshold, stop searching
        if (framesAboveThreshold.length > 0) {
          validatedResponse = framesAboveThreshold;
          break;
        }
      }

      // If no frames above threshold found after all attempts, use empty array
      if (framesAboveThreshold.length === 0) {
        validatedResponse = [];
      }

      const endTime = Date.now();
      const responseTime = (endTime - startTime) / 1000;

      // Group by platform/video_code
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

      // Transform grouped results
      const transformedResults: Promise<GroupedSearchResult | null>[] = Array.from(
        groupedResults.entries(),
      ).map(async ([videoId, frames]) => {
        // Filter out frames missing required fields
        const validFrames = frames.filter((frame) => {
          const p = frame.payload as Partial<{
            frame_number: unknown;
            frame_second: unknown;
            path: unknown;
          }>;
          return (
            typeof p.frame_number === 'number'
            && typeof p.frame_second === 'number'
            && typeof p.path === 'string'
          );
        });
        if (validFrames.length === 0) {
          return null;
        }

        // Sort by score desc
        const sortedFrames = validFrames.sort((a, b) => b.score - a.score);

        // Compute stats
        const scores = validFrames.map(f => f.score);
        const avgScore = scores.reduce((sum, s) => sum + s, 0) / scores.length;
        const maxScore = Math.max(...scores);

        const [platform, videoCode] = videoId.split('/');

        // Signed URL for video
        const videoCmd = new GetObjectCommand({
          Bucket: s3.videos,
          Key: `${platform}/${videoCode}/video.mp4`,
          ResponseContentType: 'video/mp4',
        });
        const videoPath = await getSignedUrl(s3Client, videoCmd, { expiresIn: 3600 });

        // Signed URLs for frames
        const framesWithPaths: FrameWithPaths[] = await Promise.all(
          sortedFrames.map(async (frame) => {
            const payload = frame.payload as {
              platform: string; video_code: string;
              frame_number: number;
              frame_second: number; path: string; [key: string]: unknown;
            };

            // Extract the key from the S3 URI (remove s3://bucket-name/ prefix)
            const s3Uri = payload.path;
            const keyMatch = s3Uri.match(/^s3:\/\/[^/]+\/(.+)$/);
            const s3Key = keyMatch ? keyMatch[1] : payload.path;

            const frameCmd = new GetObjectCommand({
              Bucket: s3.frames,
              Key: s3Key,
              ResponseContentType: 'image/png',
            });
            const framePath = await getSignedUrl(
              s3Client,
              frameCmd,
              { expiresIn: 3600 },
            );
            return { ...frame, frame_path: framePath };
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

      // Resolve, drop nulls, sort by max_score desc
      const results = (await Promise.all(transformedResults)).filter(
        (r): r is GroupedSearchResult => r !== null,
      );
      results.sort((a, b) => b.max_score - a.max_score);

      return results;
    } catch (error: unknown) {
      console.error('Image Search API error:', error);

      handleApiError({
        status: (error as { status?: number }).status || 500,
        data: (error as { data?: unknown }).data,
      }, 'Image Search API');
    }
  },
);
