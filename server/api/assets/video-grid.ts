import { S3Client, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { defineEventHandler, getQuery, createError } from 'h3';
import type { H3Event } from 'h3';

/**
 * GET /api/assets/video-grid
 *
 * Returns a list of pre‑signed URLs for the newest video objects in the S3 bucket.
 * Only objects whose key ends with one of the recognised video extensions are
 * considered.  The endpoint signs each object with a 1‑hour expiry and forces
 * the `Content‑Type` to `video/mp4` (or whatever the player needs) so that the
 * browser never sees a misleading MIME type.
 */

// Update this list if you add other formats (e.g. `webm`, `mov`, `m4v`).
const SUPPORTED_VIDEO_EXT = /\.(mp4|mov|webm|m4v)$/i;

export default defineEventHandler(async (event: H3Event) => {
  const runtimeConfig = useRuntimeConfig(event);
  const { s3 } = runtimeConfig;

  // ---------------------------------------------------------------------------
  // 1) Validate S3 config
  // ---------------------------------------------------------------------------
  if (!s3?.bucket || !s3?.region || !s3?.accessKeyId || !s3?.secretAccessKey) {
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
        Bucket: s3.bucket,
        MaxKeys: limit * 4,
      }),
    );

    // -------------------------------------------------------------------------
    // 5) Keep only objects with a recognised video extension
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
    // 6) Pre‑sign URLs
    // -------------------------------------------------------------------------
    const urls = await Promise.all(
      videoObjects.map(async ({ Key }) => {
        if (!Key) return null;
        try {
          const cmd = new GetObjectCommand({
            Bucket: s3.bucket,
            Key,
            // Force MIME type for browsers that rely on it.
            ResponseContentType: 'video/mp4',
          });
          return await getSignedUrl(s3Client, cmd, { expiresIn: 3600 }); // 1 h
        } catch (err) {
          console.error('Failed to sign', Key, err);
          return null;
        }
      }),
    );

    return urls.filter(Boolean);
  } catch (err) {
    console.error('Error fetching videos from S3', err);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch videos from S3',
    });
  }
});
