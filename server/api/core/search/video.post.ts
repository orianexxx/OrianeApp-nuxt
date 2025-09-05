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

const InputVideoSearchRequestSchema = z.object({
  user_id: z.string().min(1, 'User ID is required'),
  video_id: z.string().min(1, 'Video ID is required'),
  limit: z.number().int().positive().max(SEARCH_MAX_LIMIT)
    .optional().default(SEARCH_LIMIT),
});

const InputVideoFrameResultSchema = z.object({
  frame_id: z.string(),
  frame_number: z.number(),
  frame_second: z.number(),
  score: z.number(),
  payload: z.record(z.unknown()),
});

const SearchApiResultSchema = z.object({
  video_id: z.string(),
  total_frames: z.number(),
  frame_results: z.array(InputVideoFrameResultSchema),
});

type InputVideoSearchRequest = z.infer<typeof InputVideoSearchRequestSchema>;
type InputVideoSearchResponse = z.infer<typeof SearchApiResultSchema>;
type SearchApiResult = z.infer<typeof InputVideoFrameResultSchema>;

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
      // Progressive search: try increasing limits until we find frames above threshold
      let searchApiValidatedResponse: InputVideoSearchResponse[] = [];
      let hasFramesAboveThreshold = false;
      const iterations = Math.ceil(SEARCH_MAX_LIMIT / SEARCH_LIMIT);

      for (let i = 1; i <= iterations; i++) {
        const searchLimit = SEARCH_LIMIT * i;

        // Call external search API for video search
        const response = await $fetch<InputVideoSearchResponse[]>(
          cleanUrl(`${searchApiUrl}/search-by-user-content/user-video`),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-API-Key': searchApiKey,
            },
            body: {
              user_id: validatedBody.user_id,
              video_id: validatedBody.video_id,
              limit: searchLimit,
            },
          },
        );

        const currentResponse = z
          .array(SearchApiResultSchema)
          .parse(response);

        // Filter frame results by threshold for each video
        const filteredResponse = currentResponse.map(videoResult => ({
          ...videoResult,
          frame_results: videoResult.frame_results.filter(
            frame => frame.score >= THRESHOLD_SCORE,
          ),
        })).filter(videoResult => videoResult.frame_results.length > 0);

        // Check if we found any frames above threshold
        if (filteredResponse.length > 0) {
          searchApiValidatedResponse = filteredResponse;
          hasFramesAboveThreshold = true;
          break;
        }
      }

      // If no frames above threshold found after all attempts, use empty array
      if (!hasFramesAboveThreshold) {
        searchApiValidatedResponse = [];
      }

      const adminDbResponse = await adminDbClient.raw<AdminDbResult>(
          getInstagramVideosMetadata,
          [searchApiValidatedResponse.map(res => res.payload.video_code)]
      );
      const adminDbKeyMap = new Map(adminDbResponse.map(r => [`${r.platform}/${r.code}`, r]));

      const endTime = Date.now();
      const responseTime = (endTime - startTime) / 1000;

      // Transform video search response to match text/image search format
      const transformedResults: Promise<
        ResponseGroupedSearchResult[] | null>[] = searchApiValidatedResponse.map(
        async (videoResult) => {
          if (videoResult.frame_results.length === 0) {
            return null;
          }

          // Group frames by video_code from payload
          const framesByVideo = new Map<string, typeof videoResult.frame_results>();

          for (const frame of videoResult.frame_results) {
            const payload = frame.payload as {
              video_code?: string;
              [key: string]: unknown;
            };
            const videoCode = payload.video_code;
            if (!videoCode) continue;

            if (!framesByVideo.has(videoCode)) {
              framesByVideo.set(videoCode, []);
            }
            framesByVideo.get(videoCode)!.push(frame);
          }

          // Transform each video group
          const videoGroups: ResponseGroupedSearchResult[] = [];

          for (const [videoCode, frames] of framesByVideo) {
            // Use the first frame to get platform and video info
            const firstFrame = frames[0];
            const firstFramePayload = firstFrame.payload as {
              platform?: string;
              [key: string]: unknown;
            };
            const platform = firstFramePayload.platform?.toLowerCase();

            // Convert frame results to search results format
            const searchResults: SearchApiResult[] = frames.map((frame) => {
              const framePayload = frame.payload as {
                frame_number?: number;
                frame_second?: number;
                [key: string]: unknown;
              };
              return {
                frame_id: frame.frame_id,
                frame_number: frame.frame_number,
                frame_second: frame.frame_second,
                score: frame.score,
                payload: {
                  ...frame.payload,
                  // Use actual payload data, don't override
                  frame_number: framePayload.frame_number || frame.frame_number,
                  frame_second: framePayload.frame_second || frame.frame_second,
                },
              };
            });

            // Sort by score desc
            const sortedFrames = searchResults.sort((a, b) => b.score - a.score);

            // Compute stats
            const scores = searchResults.map(f => f.score);
            const avgScore = scores.reduce((sum, s) => sum + s, 0)
              / scores.length;
            const maxScore = Math.max(...scores);

            // Generate video path based on platform and video_code
            let videoKey: string;
            if (platform === 'user') {
              videoKey = `user/${videoCode}/video.mp4`;
            } else {
              videoKey = `${platform}/${videoCode}/video.mp4`;
            }

            const videoCmd = new GetObjectCommand({
              Bucket: s3.videos,
              Key: videoKey,
              ResponseContentType: 'video/mp4',
            });
            const videoPath = await getSignedUrl(
              s3Client,
              videoCmd,
              { expiresIn: 3600 },
            );

            // Signed URLs for frames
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

            videoGroups.push({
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
            });
          }

          return videoGroups;
        },
      );

      // Resolve, flatten, drop nulls, sort by max_score desc
      const results = (await Promise.all(transformedResults))
        .filter((r): r is ResponseGroupedSearchResult[] => r !== null)
        .flat()
        .sort((a, b) => b.max_score - a.max_score);

      return results;
    } catch (error: unknown) {
      console.error('Video Search API error:', error);

      handleApiError({
        status: (error as { status?: number }).status || 500,
        data: (error as { data?: unknown }).data,
      }, 'Video Search API');
    }
  },
);
