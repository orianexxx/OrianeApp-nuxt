import { S3Client, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { defineEventHandler, getQuery, createError } from 'h3';
import type { H3Event } from 'h3';

/**
 * GET /api/app/assets/video-grid
 *
 * Returns a list of video objects with their thumbnails from the S3 bucket.
 * Each object contains:
 * - platform: The root folder name (e.g. 'instagram')
 * - code: The unique identifier folder name
 * - src: Pre-signed URL for the video
 * - thumbnail: Pre-signed URL for the thumbnail (image.jpg or thumbnail.jpg)
 */

// Update this list if you add other formats (e.g. `webm`, `mov`, `m4v`).
const SUPPORTED_VIDEO_EXT = /\.(mp4|mov|webm|m4v)$/i;

interface VideoObject {
  platform: string;
  code: string;
  src: string;
  thumbnail: string;
}

export default defineEventHandler(async (event: H3Event) => {
  const runtimeConfig = useRuntimeConfig(event);
  const { s3 } = runtimeConfig;

  // ---------------------------------------------------------------------------
  // 1) Validate S3 config
  // ---------------------------------------------------------------------------
  if (!s3?.videos || !s3?.region || !s3?.accessKeyId || !s3?.secretAccessKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Server configuration error – S3 credentials missing',
    });
  }

  // ---------------------------------------------------------------------------
  // 2) Parse & validate query params
  // ---------------------------------------------------------------------------
  const { limit: rawLimit } = getQuery(event);
  const limit = Number(rawLimit) || 100;
  if (!Number.isFinite(limit) || limit < 1) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid "limit" – must be a positive integer',
    });
  }

  // ---------------------------------------------------------------------------
  // 3) S3 client
  // ---------------------------------------------------------------------------
  const s3Client = new S3Client({
    region: s3.region,
    credentials: {
      accessKeyId: s3.accessKeyId,
      secretAccessKey: s3.secretAccessKey,
    },
  });

  try {
    // -------------------------------------------------------------------------
    // 4) List objects – we pull a little more than `limit` because we may drop
    //    non‑video objects afterwards.
    // -------------------------------------------------------------------------
    const { Contents = [] } = await s3Client.send(
      new ListObjectsV2Command({
        Bucket: s3.videos,
        MaxKeys: limit * 4,
      }),
    );

    // -------------------------------------------------------------------------
    // 5) Keep only objects with a recognised video extension and extract metadata
    // -------------------------------------------------------------------------
    const videoObjects = Contents.filter(
      obj => obj.Key && SUPPORTED_VIDEO_EXT.test(obj.Key!),
    )
      // newest first
      .sort((a, b) => {
        const aTime = a.LastModified?.getTime() ?? 0;
        const bTime = b.LastModified?.getTime() ?? 0;
        return bTime - aTime;
      })
      .slice(0, limit);

    // -------------------------------------------------------------------------
    // 6) Generate signed URLs for videos and thumbnails
    // -------------------------------------------------------------------------
    const results = await Promise.all(
      videoObjects.map(async ({ Key }) => {
        if (!Key) return null;

        // Extract platform and code from the path
        const pathParts = Key.split('/');
        if (pathParts.length < 3) return null; // Invalid path structure

        const platform = pathParts[0];
        const code = pathParts[1];
        const imageKey = `${platform}/${code}/image.jpg`;
        const thumbnailKey = `${platform}/${code}/thumbnail.jpg`;

        try {
          // Get video URL
          const videoCmd = new GetObjectCommand({
            Bucket: s3.videos,
            Key,
            ResponseContentType: 'video/mp4',
          });
          const videoUrl = await getSignedUrl(s3Client, videoCmd, { expiresIn: 3600 });

          // Try to get thumbnail URL (first try image.jpg, then thumbnail.jpg)
          let thumbnailUrl = '';
          try {
            const imageCmd = new GetObjectCommand({
              Bucket: s3.videos,
              Key: imageKey,
              ResponseContentType: 'image/jpeg',
            });
            thumbnailUrl = await getSignedUrl(
              s3Client,
              imageCmd,
              { expiresIn: 3600 },
            );
          } catch {
            try {
              const thumbnailCmd = new GetObjectCommand({
                Bucket: s3.videos,
                Key: thumbnailKey,
                ResponseContentType: 'image/jpeg',
              });
              thumbnailUrl = await getSignedUrl(
                s3Client,
                thumbnailCmd,
                { expiresIn: 3600 },
              );
            } catch {
              console.error('No thumbnail found for', Key);
              return null;
            }
          }

          return {
            platform,
            code,
            src: videoUrl,
            thumbnail: thumbnailUrl,
          } as VideoObject;
        } catch (err) {
          console.error('Failed to sign', Key, err);
          return null;
        }
      }),
    );
    // Shuffle results array
    const shuffledResults = results.filter(Boolean).sort(() => Math.random() - 0.5);
    return shuffledResults;
  } catch (err) {
    console.error('Error fetching videos from S3', err);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch videos from S3',
    });
  }
});
