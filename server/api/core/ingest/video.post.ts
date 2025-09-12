// authenticated user through bearer token
// forwards video file(s) to external search API for ingestion under the current user
// returns a normalized summary of processed files

import { defineEventHandler, createError, getHeader } from 'h3';
import type { H3Event } from 'h3';
import { parseMultipart } from '../../../utils/multipart';
import { callSearchApi } from '../../../utils/searchApi';

export default defineEventHandler(async (event: H3Event) => {
  try {
    // Method guard
    if (event.method !== 'POST') {
      throw createError({
        statusCode: 405,
        statusMessage: 'Method not allowed. Only POST is supported.',
      });
    }

    // Auth guard
    const userId = event.context.auth?.user?.id as string | undefined;
    if (!userId) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Authentication required',
      });
    }

    // Content-Type guard
    const contentType = getHeader(event, 'content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Content-Type must be multipart/form-data',
      });
    }

    // Parse multipart form data
    const { videos } = await parseMultipart(event);

    if (!videos || videos.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'No valid video files found',
      });
    }

    const isBatch = videos.length > 1;
    const formData = new FormData();

    if (isBatch) {
      for (const file of videos) {
        const blob = new Blob([file.data as BlobPart], { type: file.contentType });
        formData.append('files', blob, file.filename);
      }
    } else {
      const file = videos[0];
      const blob = new Blob([file.data as BlobPart], { type: file.contentType });
      formData.append('file', blob, file.filename);
    }

    // Build path expected by external API (single vs batch) and include userId
    const path = isBatch
      ? `/add-content/video/batch/${userId}`
      : `/add-content/video/${userId}`;

    // Forward to external API
    const apiResponse = await callSearchApi(event, path, {
      method: 'POST',
      body: formData,
    });

    // Normalize response
    if (isBatch) {
      const batch = apiResponse as {
        message?: string;
        successful_uploads?: Array<{ filename?: string; video_id?: string }>;
        failed_uploads?: Array<{ filename?: string; error?: string }>;
      };

      const results = [] as Array<{
        filename: string;
        success: boolean;
        contentId?: string;
        error?: string;
        size?: number;
        contentType?: string;
      }>;

      let successfulFiles = 0;
      let failedFiles = 0;

      for (const u of (batch.successful_uploads || [])) {
        results.push({
          filename: u.filename || 'unknown',
          success: true,
          contentId: u.video_id || undefined,
          size: 0,
          contentType: 'video/*',
        });
        successfulFiles++;
      }

      for (const f of (batch.failed_uploads || [])) {
        results.push({
          filename: f.filename || 'unknown',
          success: false,
          error: f.error || 'Upload failed',
          size: 0,
          contentType: 'video/*',
        });
        failedFiles++;
      }

      return {
        success: true,
        message: batch.message || `Successfully processed ${successfulFiles} file(s)`,
        data: {
          totalFiles: videos.length,
          successfulFiles,
          failedFiles,
          files: results,
        },
      };
    }

    // Single response
    const single = apiResponse as {
      status?: string;
      message?: string;
      video_id?: string;
    };

    const file = videos[0];

    const normalizedStatus = (single.status || '').toString().toLowerCase();
    const ok = Boolean(single.video_id)
      || normalizedStatus === 'success'
      || normalizedStatus === 'completed'
      || normalizedStatus === 'ok'
      || normalizedStatus === 'done';

    return {
      success: true,
      message: single.message || (ok
        ? 'Video uploaded successfully'
        : 'Video upload finished with issues'),
      data: {
        totalFiles: 1,
        successfulFiles: ok ? 1 : 0,
        failedFiles: ok ? 0 : 1,
        files: [
          {
            filename: file.filename,
            success: ok,
            contentId: single.video_id || undefined,
            error: ok ? undefined : (single.message ? `Upload failed: ${single.message}` : 'Upload failed'),
            size: file.size,
            contentType: file.contentType,
          },
        ],
      },
    };
  } catch (error) {
    // Re-throw H3 errors
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error as { statusCode: number; statusMessage: string };
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error',
    });
  }
});
