// Shared utility for processing search results and returning aggregated video structure

import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { z } from 'zod';
import { adminDbClient } from '~/server/database/client';
import getInstagramVideosMetadata
  from '~/server/database/functions/admin/getInstagramVideosMetadata';

export const SearchApiResultSchema = z.object({
  id: z.string(),
  score: z.number(),
  payload: z.record(z.unknown()),
});

export type SearchApiResult = z.infer<typeof SearchApiResultSchema>;

// Frame with S3 paths
export interface FrameWithPaths extends SearchApiResult {
  frame_path: string;
}

export type AdminDbResult = {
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
};

export type ResponseGroupedSearchResult = {
  platform: string;
  video_code: string;
  video_id: string;
  video_url: string;
  thumbnail_url: string;
  duration: number;
  publish_date: string;
  caption: string;
  audio_id: string;
  audio_title: string;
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

export async function processSearchResults(
  searchResults: SearchApiResult[],
  s3Config: any,
  startTime: number,
): Promise<ResponseGroupedSearchResult[]> {
  console.log('processSearchResults called with:', {
    searchResultsCount: searchResults.length,
    hasS3Config: !!s3Config,
    startTime,
  });
  const s3Client = new S3Client({
    region: s3Config.region,
    credentials: {
      accessKeyId: s3Config.accessKeyId,
      secretAccessKey: s3Config.secretAccessKey,
    },
  });

  // Extract video codes safely
  const videoCodes = searchResults.map((res) => {
    const payload = res.payload as any;
    return payload?.video_code;
  }).filter(Boolean);

  console.log('Fetching admin DB metadata for video codes:', videoCodes);
  console.log('Sample search result payload:', searchResults[0]?.payload);

  const adminDbResponse = await adminDbClient.raw<AdminDbResult>(
    getInstagramVideosMetadata,
    [videoCodes],
  );

  console.log('Admin DB response count:', adminDbResponse.length);

  const adminDbKeyMap = new Map(
    adminDbResponse.map(r => [`${r.platform}/${r.code}`, r]),
  );

  const endTime = Date.now();
  const responseTime = (endTime - startTime) / 1000;

  // Group by platform/video_code
  const groupedResults = new Map<string, SearchApiResult[]>();
  for (const result of searchResults) {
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
  const transformedResults: Promise<ResponseGroupedSearchResult | null>[]
    = Array.from(groupedResults.entries()).map(async ([videoId, frames]) => {
      // Filter out frames missing required fields
      const validFrames = frames.filter((frame) => {
        const p = frame.payload as Partial<{
          platform: unknown;
          video_code: unknown;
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
        Bucket: s3Config.videos,
        Key: `${platform}/${videoCode}/video.mp4`,
        ResponseContentType: 'video/mp4',
      });
      const videoPath = await getSignedUrl(s3Client, videoCmd, {
        expiresIn: 3600,
      });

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
            Bucket: s3Config.frames,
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
        Bucket: s3Config.videos,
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
        Bucket: s3Config.handles,
        Key: `${adminDbVideoMetadata?.platform}/${adminDbVideoMetadata?.username}/pfp.jpg`,
        ResponseContentType: 'image/png',
      });
      const profilePicturePath = await getSignedUrl(
        s3Client,
        profilePictureCmd,
        { expiresIn: 3600 },
      );

      return {
        platform: adminDbVideoMetadata?.platform || '',
        video_code: adminDbVideoMetadata?.code || '',
        video_id: `${adminDbVideoMetadata?.platform}/${adminDbVideoMetadata?.code}`,
        video_url: videoPath,
        thumbnail_url: thumbnailPath,
        duration: adminDbVideoMetadata?.duration || 0,
        publish_date: adminDbVideoMetadata?.publish_date || '',
        caption: adminDbVideoMetadata?.caption || '',
        audio_id: adminDbVideoMetadata?.audio_id || '',
        audio_title: adminDbVideoMetadata?.audio_title || '',
        audio_url: adminDbVideoMetadata?.audio_url || '',
        nb_views: adminDbVideoMetadata?.ig_play_count || 0,
        nb_likes: adminDbVideoMetadata?.like_count || 0,
        nb_comments: adminDbVideoMetadata?.comment_count || 0,
        nb_shares: adminDbVideoMetadata?.reshare_count || 0,
        nb_saves: adminDbVideoMetadata?.favorites_count || 0,
        engagement_rate_per_views:
          adminDbVideoMetadata?.engagement_rate_per_views || 0,
        engagement_rate_per_followers:
          adminDbVideoMetadata?.engagement_rate_per_followers || 0,
        location: adminDbVideoMetadata?.location || '',
        account_id: adminDbVideoMetadata?.user_id || '',
        account_username: adminDbVideoMetadata?.username || '',
        account_profile_url: adminDbVideoMetadata?.profile_url || '',
        account_name: adminDbVideoMetadata?.full_name || '',
        account_verified: adminDbVideoMetadata?.is_verified || false,
        account_follower_count: adminDbVideoMetadata?.followers_count || 0,
        account_following_count: adminDbVideoMetadata?.following_count || 0,
        account_total_posts_count: adminDbVideoMetadata?.posts_count || 0,
        account_bio: adminDbVideoMetadata?.biography || '',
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
}
