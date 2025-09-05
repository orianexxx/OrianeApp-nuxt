import { GetObjectCommand, S3Client }                from '@aws-sdk/client-s3';
import { getSignedUrl }                              from '@aws-sdk/s3-request-presigner';
import type { H3Event }                              from 'h3';
import { createError, defineEventHandler, readBody } from 'h3';
import { z }                                         from 'zod';
import { adminDbClient }                             from "~/server/database/client";
import getInstagramVideosMetadata
                                                     from "~/server/database/functions/admin/getInstagramVideosMetadata";
import { handleApiError }                            from '~/server/utils/handleApiError';
import { cleanUrl }                                  from '~/utils';

const THRESHOLD_SCORE = 0.3;
const SEARCH_LIMIT = 200;
const SEARCH_MAX_LIMIT = 1_000;

const InputImageSearchRequestSchema = z.object({
  user_id: z.string().min(1, 'User ID is required'),
  image_id: z.string().min(1, 'Image ID is required'),
  limit: z.number().int().positive().max(SEARCH_MAX_LIMIT)
    .optional().default(SEARCH_LIMIT),
});

const SearchApiResultSchema = z.object({
  id: z.string(),
  score: z.number(),
  payload: z.record(z.unknown()),
});

type InputImageSearchRequest = z.infer<typeof InputImageSearchRequestSchema>;
type SearchApiResult = z.infer<typeof SearchApiResultSchema>;

// Frame with S3 paths
interface FrameWithPaths extends SearchApiResult {
  frame_path: string;
}

type AdminDbResult = {
    platform: string;
    code: string;
    duration: number;
    publish_date: string;
    caption: string;
    audio_id: string;
    audio_title: string;
    audio_url: string;
    ig_play_count: number;
    like_count: number;
    comment_count: number;
    reshare_count: number;
    favorites_count: number;
    engagement_rate_per_views: number;
    engagement_rate_per_followers: number;
    location: string;
    user_id: string;
    username: string;
    profile_url: string;
    full_name: string;
    is_verified: boolean;
    followers_count: number;
    following_count: number;
    posts_count: number;
    biography: string;
}

// Grouped response schema
type ResponseGroupedSearchResult = {
    platform: string;
    video_code: string;
    video_id: string;
    video_url: string;
    thumbnail_url: string;
    duration: number;
    publish_date: string;
    caption: string;
    audio_title: string;
    audio_id: string;
    audio_url: string;
    nb_views: number;
    nb_likes: number;
    nb_comments: number;
    nb_shares: number;
    nb_saves: number;
    engagement_rate_per_views: number;
    engagement_rate_per_followers: number;
    location: string;
    account_id: string;
    account_username: string;
    account_profile_url: string;
    account_name: string;
    account_verified: boolean;
    account_follower_count: number;
    account_following_count: number;
    account_total_posts_count: number;
    account_bio: string;
    account_profile_picture_url: string;
    avg_score: number;
    max_score: number;
    video_path: string;
    frames: FrameWithPaths[];
    responsed_in: number;
};

export default defineEventHandler(
  async (event: H3Event): Promise<ResponseGroupedSearchResult[]> => {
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
    if (!s3?.videos || !s3?.frames || !s3.handles || !s3?.region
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
    let validatedBody: InputImageSearchRequest;
    try {
      validatedBody = InputImageSearchRequestSchema.parse(body);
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
      let searchApiValidatedResponse: SearchApiResult[] = [];
      let framesAboveThreshold: SearchApiResult[] = [];
      const iterations = Math.ceil(SEARCH_MAX_LIMIT / SEARCH_LIMIT);

      for (let i = 1; i <= iterations; i++) {
        const searchLimit = SEARCH_LIMIT * i;
        // Call external search API for image search
        const response = await $fetch<SearchApiResult[]>(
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

        searchApiValidatedResponse = z
          .array(SearchApiResultSchema)
          .parse(response);

        // Filter frames above threshold
        framesAboveThreshold = searchApiValidatedResponse.filter(
          frame => frame.score >= THRESHOLD_SCORE,
        );

        // If we found frames above threshold, stop searching
        if (framesAboveThreshold.length > 0) {
          searchApiValidatedResponse = framesAboveThreshold;
          break;
        }
      }

      // If no frames above threshold found after all attempts, use empty array
      if (framesAboveThreshold.length === 0) {
        searchApiValidatedResponse = [];
      }

      const adminDbResponse = await adminDbClient.raw<AdminDbResult>(
          getInstagramVideosMetadata,
          [searchApiValidatedResponse.map(res => res.payload.video_code)]
      );
      const adminDbKeyMap = new Map(adminDbResponse.map(r => [`${r.platform}/${r.code}`, r]));

      const endTime = Date.now();
      const responseTime = (endTime - startTime) / 1000;

      // Group by platform/video_code
      const groupedResults = new Map<string, SearchApiResult[]>();
      for (const result of searchApiValidatedResponse) {
        const payload = result.payload as {
          platform: string;
          video_code: string;
          [key: string]: unknown;
        };
        const videoId = `${payload.platform.toLowerCase()}/${payload.video_code}`;
        if (!groupedResults.has(videoId)) {
          groupedResults.set(videoId, []);
        }
        groupedResults.get(videoId)!.push(result);
      }

      // Transform grouped results
      const transformedResults: Promise<ResponseGroupedSearchResult | null>[] = Array.from(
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

	    const adminDbVideoMetadata = adminDbKeyMap.get(videoId);

        // Sign Thumbnail URL
        const thumbnailCmd = new GetObjectCommand({
            Bucket: s3.videos,
            Key: `${adminDbVideoMetadata?.platform}/${adminDbVideoMetadata?.code}/image.jpg`,
            ResponseContentType: 'image/png',
        });
        const thumbnailPath = await getSignedUrl(
            s3Client,
            thumbnailCmd,
            { expiresIn: 3600 },
        );

        // Sign profile picture URL
        const profilePictureCmd = new GetObjectCommand({
            Bucket: s3.handles,
            Key: `${adminDbVideoMetadata?.platform}/${adminDbVideoMetadata?.username}/pfp.jpg`,
            ResponseContentType: 'image/png',
        });
        const profilePicturePath = await getSignedUrl(
            s3Client,
            profilePictureCmd,
            { expiresIn: 3600 },
        );

	    return {
		    platform: adminDbVideoMetadata?.platform,
		    video_code: adminDbVideoMetadata?.code,
		    video_id: `${adminDbVideoMetadata?.platform}/${adminDbVideoMetadata?.code}`,
		    video_url: videoPath,
		    thumbnail_url: thumbnailPath,
		    duration: adminDbVideoMetadata?.duration,
		    publish_date: adminDbVideoMetadata?.publish_date,
		    caption: adminDbVideoMetadata?.caption,
		    audio_id: adminDbVideoMetadata?.audio_id,
		    audio_title: adminDbVideoMetadata?.audio_title,
		    audio_url: adminDbVideoMetadata?.audio_url,
		    nb_views: adminDbVideoMetadata?.ig_play_count,
		    nb_likes: adminDbVideoMetadata?.like_count,
		    nb_comments: adminDbVideoMetadata?.comment_count,
		    nb_shares: adminDbVideoMetadata?.reshare_count,
		    nb_saves: adminDbVideoMetadata?.favorites_count,
		    engagement_rate_per_views: adminDbVideoMetadata?.engagement_rate_per_views,
		    engagement_rate_per_followers: adminDbVideoMetadata?.engagement_rate_per_followers,
		    location: adminDbVideoMetadata?.location,
		    account_id: adminDbVideoMetadata?.user_id,
		    account_username: adminDbVideoMetadata?.username,
		    account_profile_url: adminDbVideoMetadata?.profile_url,
		    account_name: adminDbVideoMetadata?.full_name,
		    account_verified: adminDbVideoMetadata?.is_verified,
		    account_follower_count: adminDbVideoMetadata?.followers_count,
		    account_following_count: adminDbVideoMetadata?.following_count,
		    account_total_posts_count: adminDbVideoMetadata?.posts_count,
		    account_bio: adminDbVideoMetadata?.biography,
		    account_profile_picture_url: profilePicturePath,
		    avg_score: avgScore,
		    max_score: maxScore,
		    video_path: videoPath,
		    frames: framesWithPaths,
		    responsed_in: responseTime,
	    };
      });

      // Resolve, drop nulls, sort by max_score desc
      const results = (await Promise.all(transformedResults)).filter(
        (r): r is ResponseGroupedSearchResult => r !== null,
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
