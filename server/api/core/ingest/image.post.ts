// authenticated user through bearer token
// forwards image file(s) to external search API for ingestion under the current user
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
    const { images } = await parseMultipart(event);

    if (!images || images.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'No valid image files found',
      });
    }

    const isBatch = images.length > 1;
    const formData = new FormData();

    if (isBatch) {
      for (const file of images) {
        const blob = new Blob([file.data as BlobPart], { type: file.contentType });
        formData.append('files', blob, file.filename);
      }
    } else {
      const file = images[0];
      const blob = new Blob([file.data as BlobPart], { type: file.contentType });
      formData.append('file', blob, file.filename);
    }

    const path = '/ingest/image';

    // Forward to external API
    console.log('Forwarding to SEARCH_API:', path);
    console.log('FormData keys:', Array.from(formData.keys()));
    
    const apiResponse = await callSearchApi(event, path, {
      method: 'POST',
      body: formData,
    });
    
    console.log('SEARCH_API response:', apiResponse);

    // Normalize response
    if (isBatch) {
      const batch = apiResponse as {
        message?: string;
        successful_uploads?: Array<{ filename?: string; image_id?: string }>;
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
          contentId: u.image_id || undefined,
          size: 0,
          contentType: 'image/*',
        });
        successfulFiles++;
      }

      for (const f of (batch.failed_uploads || [])) {
        results.push({
          filename: f.filename || 'unknown',
          success: false,
          error: f.error || 'Upload failed',
          size: 0,
          contentType: 'image/*',
        });
        failedFiles++;
      }

      return {
        success: true,
        message: batch.message || `Successfully processed ${successfulFiles} file(s)`,
        data: {
          totalFiles: images.length,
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
      image_id?: string;
    };

    const file = images[0];
    const ok = single.status === 'success' || single.status === 'completed';

    return {
      success: true,
      message: single.message || (ok ? 'Image uploaded successfully' : 'Image upload finished with issues'),
      data: {
        totalFiles: 1,
        successfulFiles: ok ? 1 : 0,
        failedFiles: ok ? 0 : 1,
        files: [
          {
            filename: file.filename,
            success: ok,
            contentId: single.image_id || undefined,
            error: ok ? undefined : single.message || 'Upload failed',
            size: file.size,
            contentType: file.contentType,
          },
        ],
      },
    };
  } catch (error) {
    // Re-throw H3 errors
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error as any;
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error',
    });
  }
});
