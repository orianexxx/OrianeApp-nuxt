import { defineEventHandler, createError, getHeader } from 'h3';
import type { H3Event } from 'h3';
import { parseMultipart } from '~/server/utils/multipart';
import { callSearchApi } from '~/server/utils/searchApi';
import type { AddContentResponse, FileStatus } from '~/server/api/schemas/content';

/**
 * @openapi
 * /api/core/content/add:
 *   post:
 *     summary: Upload content files
 *     description: Upload image and video files for content processing
 *     tags:
 *       - Content
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Image or video files to upload
 *             required:
 *               - files
 *           encoding:
 *             files:
 *               contentType: image/*, video/*
 *     responses:
 *       '200':
 *         description: Content uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Successfully processed 2 file(s)"
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalFiles:
 *                       type: integer
 *                       minimum: 0
 *                       example: 2
 *                     successfulFiles:
 *                       type: integer
 *                       minimum: 0
 *                       example: 2
 *                     failedFiles:
 *                       type: integer
 *                       minimum: 0
 *                       example: 0
 *                     files:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           filename:
 *                             type: string
 *                             example: "image.jpg"
 *                           success:
 *                             type: boolean
 *                             example: true
 *                           contentId:
 *                             type: string
 *                             format: uuid
 *                             example: "123e4567-e89b-12d3-a456-426614174000"
 *                           error:
 *                             type: string
 *                             nullable: true
 *                             example: null
 *                           size:
 *                             type: integer
 *                             minimum: 1
 *                             example: 1024000
 *                           contentType:
 *                             type: string
 *                             example: "image/jpeg"
 *                     processingTime:
 *                       type: number
 *                       minimum: 0
 *                       example: 1.5
 *       '400':
 *         description: Bad request - invalid content type or no files
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 400
 *                 statusMessage:
 *                   type: string
 *                   example: "Content-Type must be multipart/form-data"
 *       '401':
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 401
 *                 statusMessage:
 *                   type: string
 *                   example: "Authentication required"
 *       '405':
 *         description: Method not allowed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 405
 *                 statusMessage:
 *                   type: string
 *                   example: "Method not allowed. Only POST is supported."
 *       '500':
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 500
 *                 statusMessage:
 *                   type: string
 *                   example: "Internal server error"
 */

export default defineEventHandler(async (event: H3Event) => {
  try {
    // 1. Ensure method is POST and content-type contains multipart/form-data
    if (event.method !== 'POST') {
      throw createError({
        statusCode: 405,
        statusMessage: 'Method not allowed. Only POST is supported.',
      });
    }

    const contentType = getHeader(event, 'content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Content-Type must be multipart/form-data',
      });
    }

    // Retrieve userId from event.context.auth.user.id (throw 401 if missing)
    const userId = event.context.auth?.user?.id;
    if (!userId) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Authentication required',
      });
    }

    // 2. Use parseMultipart utility to separate images/videos
    const { images, videos, otherFiles } = await parseMultipart(event);

    // Check if we have any files to process
    if (images.length === 0 && videos.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'No valid image or video files found',
      });
    }

    // Reject other file types for now
    if (otherFiles.length > 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Only image and video files are supported',
      });
    }

    const results: FileStatus[] = [];
    let successfulFiles = 0;
    let failedFiles = 0;

    // 8. Handle mixed uploads by sending separate requests for images and videos

    // Process images
    if (images.length > 0) {
      try {
        const imageResults = await processFiles(event, images, 'image', userId);
        results.push(...imageResults.files);
        successfulFiles += imageResults.successfulFiles;
        failedFiles += imageResults.failedFiles;
      } catch (error) {
        console.error('Error processing images:', error);
        // Mark all images as failed
        for (const image of images) {
          results.push({
            filename: image.filename,
            success: false,
            error: 'Failed to process image',
            size: image.size,
            contentType: image.contentType,
          });
          failedFiles++;
        }
      }
    }

    // Process videos
    if (videos.length > 0) {
      try {
        const videoResults = await processFiles(event, videos, 'video', userId);
        results.push(...videoResults.files);
        successfulFiles += videoResults.successfulFiles;
        failedFiles += videoResults.failedFiles;
      } catch (error) {
        console.error('Error processing videos:', error);
        // Mark all videos as failed
        for (const video of videos) {
          results.push({
            filename: video.filename,
            success: false,
            error: 'Failed to process video',
            size: video.size,
            contentType: video.contentType,
          });
          failedFiles++;
        }
      }
    }

    // 7. Return success response
    const response: AddContentResponse = {
      success: true,
      message: `Successfully processed ${successfulFiles} file(s)`,
      data: {
        totalFiles: images.length + videos.length,
        successfulFiles,
        failedFiles,
        files: results,
      },
    };

    return response;
  } catch (error) {
    console.error('Error in add content endpoint:', error);

    // Re-throw H3 errors
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error;
    }

    // Handle unknown errors
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error',
    });
  }
});

// Helper function to process files (images or videos)
async function processFiles(
  event: H3Event,
  files: Array<{ filename: string; data: Buffer; contentType: string; size: number }>,
  type: 'image' | 'video',
  userId: string,
): Promise<{ files: FileStatus[]; successfulFiles: number; failedFiles: number }> {
  // 3. Determine endpoint paths
  const isBatch = files.length > 1;
  const basePath = isBatch
    ? `/add-content/${type}/batch/${userId}`
    : `/add-content/${type}/${userId}`;

  // 4. Build FormData programmatically, append each file as Blob
  const formData = new FormData();

  if (isBatch) {
    // For batch uploads, use 'files' parameter
    for (const file of files) {
      const blob = new Blob([file.data], { type: file.contentType });
      formData.append('files', blob, file.filename);
    }
  } else {
    // For single file uploads, use 'file' parameter
    const file = files[0];
    const blob = new Blob([file.data], { type: file.contentType });
    formData.append('file', blob, file.filename);
  }

  // 5. Perform callSearchApi with FormData
  const response = await callSearchApi(event, basePath, {
    method: 'POST',
    body: formData,
    // Note: Don't set Content-Type header, let $fetch handle the boundary
  });

  // 6. Handle different response structures for single vs batch uploads
  if (isBatch) {
    // Batch response structure
    const batchResponse = response as {
      message: string;
      successful_uploads: Array<{
        filename?: string;
        image_id?: string;
        video_id?: string;
        image_url?: string;
        video_url?: string;
        status?: string;
      }>;
      failed_uploads: Array<{
        filename?: string;
        error?: string;
      }>;
      total_processed: number;
    };

    const results: FileStatus[] = [];
    let successfulFiles = 0;
    let failedFiles = 0;

    // Process successful uploads
    for (const upload of batchResponse.successful_uploads) {
      results.push({
        filename: upload.filename || 'unknown',
        success: true,
        contentId: upload.image_id || upload.video_id || '',
        error: undefined,
        size: 0, // Size not provided in response
        contentType: type === 'image' ? 'image/*' : 'video/*',
      });
      successfulFiles++;
    }

    // Process failed uploads
    for (const upload of batchResponse.failed_uploads) {
      results.push({
        filename: upload.filename || 'unknown',
        success: false,
        error: upload.error || 'Upload failed',
        size: 0,
        contentType: type === 'image' ? 'image/*' : 'video/*',
      });
      failedFiles++;
    }

    return {
      files: results,
      successfulFiles,
      failedFiles,
    };
  } else {
    // Single file response structure
    const singleResponse = response as {
      message: string;
      image_id?: string;
      video_id?: string;
      image_url?: string;
      video_url?: string;
      status: string;
    };

    const file = files[0];
    const success = singleResponse.status === 'success'
      || singleResponse.status === 'completed';

    const contentId = singleResponse.image_id || singleResponse.video_id || '';
    const result: FileStatus = {
      filename: file.filename,
      success,
      contentId,
      error: success ? undefined : singleResponse.message,
      size: file.size,
      contentType: file.contentType,
    };

    return {
      files: [result],
      successfulFiles: success ? 1 : 0,
      failedFiles: success ? 0 : 1,
    };
  }
}
