import { defineEventHandler } from 'h3';
import type { H3Event } from 'h3';

export default defineEventHandler(async (event: H3Event) => {
  // Skip auth for testing
  const runtimeConfig = useRuntimeConfig(event);
  const { s3 } = runtimeConfig;

  return {
    s3Config: {
      app: s3?.app || 'NOT CONFIGURED',
      videos: s3?.videos || 'NOT CONFIGURED',
      frames: s3?.frames || 'NOT CONFIGURED',
      handles: s3?.handles || 'NOT CONFIGURED',
      region: s3?.region || 'NOT CONFIGURED',
      hasAccessKey: !!s3?.accessKeyId,
      hasSecretKey: !!s3?.secretAccessKey,
    },
    environment: {
      NUXT_S3_APP: process.env.NUXT_S3_APP || 'NOT SET',
      NUXT_S3_VIDEOS: process.env.NUXT_S3_VIDEOS || 'NOT SET',
      NUXT_S3_FRAMES: process.env.NUXT_S3_FRAMES || 'NOT SET',
      NUXT_S3_HANDLES: process.env.NUXT_S3_HANDLES || 'NOT SET',
      NUXT_S3_REGION: process.env.NUXT_S3_REGION || 'NOT SET',
      NUXT_S3_ACCESS_KEY: process.env.NUXT_S3_ACCESS_KEY ? 'SET' : 'NOT SET',
      NUXT_S3_SECRET_ACCESS_KEY: process.env.NUXT_S3_SECRET_ACCESS_KEY ? 'SET' : 'NOT SET',
    }
  };
});
