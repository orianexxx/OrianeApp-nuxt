import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { defineEventHandler, getQuery, createError, setHeader } from 'h3';
import type { H3Event } from 'h3';

/**
 * GET /api/app/assets/download-video?platform=instagram&code=DE2fh7KMSeL
 *
 * Downloads a video file from S3 with proper headers to force download
 */

export default defineEventHandler(async (event: H3Event) => {
  // Authentication guard - check if user is authenticated
  if (!event.context.auth) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized: Authentication required',
    });
  }

  const runtimeConfig = useRuntimeConfig(event);
  const { s3 } = runtimeConfig;

  // Validate S3 config
  if (!s3?.videos || !s3?.region || !s3?.accessKeyId || !s3?.secretAccessKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Server configuration error – S3 credentials missing',
    });
  }

  // Parse query params
  const { platform, code } = getQuery(event);

  if (!platform || !code) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Missing required parameters: platform and code',
    });
  }

  // Create S3 client
  const s3Client = new S3Client({
    region: s3.region,
    credentials: {
      accessKeyId: s3.accessKeyId,
      secretAccessKey: s3.secretAccessKey,
    },
  });

  try {
    // Construct the video key
    const videoKey = `${platform}/${code}/video.mp4`;

    // Get the video object from S3
    const command = new GetObjectCommand({
      Bucket: s3.videos,
      Key: videoKey,
    });

    const response = await s3Client.send(command);

    if (!response.Body) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Video not found',
      });
    }

    // Set headers to force download
    setHeader(event, 'Content-Type', 'video/mp4');
    setHeader(event, 'Content-Disposition', `attachment; filename="${code}.mp4"`);
    setHeader(event, 'Cache-Control', 'no-cache');

    // Convert stream to buffer and return
    const chunks: Uint8Array[] = [];
    const reader = response.Body.transformToWebStream().getReader();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }

    // Concatenate all chunks
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const result = new Uint8Array(totalLength);
    let offset = 0;

    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.length;
    }

    return result;
  } catch (error) {
    console.error('Error downloading video:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to download video',
    });
  }
});
