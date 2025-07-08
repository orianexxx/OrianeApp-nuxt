import { defineEventHandler, createError, getHeader } from 'h3';
import type { H3Event } from 'h3';
import { parseMultipart } from '~/server/utils/multipart';
import { callSearchApi } from '~/server/utils/searchApi';
import type { AddContentResponse, FileStatus } from '~/server/schemas/content';

/**
 * @openapi
 * /api/core/content/add-video:
 *   post:
 *     summary: Upload a single video file
 *     description: Upload one video file for content processing, frames extraction,
 *      and embeddings extraction.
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
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Single video file to upload
 *             required:
 *               - file
 *           encoding:
 *             file:
 *               contentType: video/*
 *     responses:
 *       '200':
 *         description: Video uploaded successfully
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
 *                   example: "Successfully processed video"
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalFiles:
 *                       type: integer
 *                       minimum: 1
 *                       maximum: 1
 *                       example: 1
 *                     successfulFiles:
 *                       type: integer
 *                       minimum: 0
 *                       maximum: 1
 *                       example: 1
 *                     failedFiles:
 *                       type: integer
 *                       minimum: 0
 *                       maximum: 1
 *                       example: 0
 *                     files:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           filename:
 *                             type: string
 *                             example: "video.mp4"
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
 *                             example: 10240000
 *                           contentType:
 *                             type: string
 *                             example: "video/mp4"
 *                     processingTime:
 *                       type: number
 *                       minimum: 0
 *                       example: 5.2
 *       '400':
 *         description: Bad request - invalid content type, no file, or multiple files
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
 *                   example: "Only one video file is allowed"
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

    // Check if we have exactly one video file
    if (videos.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'No video file found. Please upload a video file.',
      });
    }

    if (videos.length > 1) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Only one video file is allowed. Please upload a single video.',
      });
    }

    // Reject images and other file types
    if (images.length > 0) {
      throw createError({
        statusCode: 400,
        statusMessage: `Image files are not allowed. Please use 
          /api/core/content/add-image for image uploads.`,
      });
    }

    if (otherFiles.length > 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Only video files are supported.',
      });
    }

    // 3. Process the single video
    const video = videos[0];

    // Check file size to prevent 413 errors (50MB limit for videos)
    const maxFileSize = 250 * 1024 * 1024; // 250MB
    if (video.size > maxFileSize) {
      throw createError({
        statusCode: 400,
        statusMessage: `File too large. Maximum size is 250MB. 
          Your file is ${(video.size / (1024 * 1024)).toFixed(1)}MB.`,
      });
    }

    const startTime = Date.now();

    try {
      const result = await processSingleVideo(event, video, userId);
      const processingTime = (Date.now() - startTime) / 1000;

      // 4. Return success response
      const response: AddContentResponse = {
        success: true,
        message: 'Successfully processed video',
        data: {
          totalFiles: 1,
          successfulFiles: result.success ? 1 : 0,
          failedFiles: result.success ? 0 : 1,
          files: [result],
          processingTime,
        },
      };

      return response;
    } catch (error) {
      console.error('Error processing video:', error);

      const result: FileStatus = {
        filename: video.filename,
        success: false,
        error: 'Failed to process video',
        size: video.size,
        contentType: video.contentType,
      };

      const processingTime = (Date.now() - startTime) / 1000;

      const response: AddContentResponse = {
        success: false,
        message: 'Failed to process video',
        data: {
          totalFiles: 1,
          successfulFiles: 0,
          failedFiles: 1,
          files: [result],
          processingTime,
        },
      };

      return response;
    }
  } catch (error) {
    console.error('Error in add-video endpoint:', error);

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

// Helper function to process a single video
async function processSingleVideo(
  event: H3Event,
  video: { filename: string; data: Buffer; contentType: string; size: number },
  userId: string,
): Promise<FileStatus> {
  // Build FormData for single video upload
  const formData = new FormData();
  // Use File instead of Blob for Bun compatibility
  const file = new File([video.data], video.filename, { type: video.contentType });
  formData.append('file', file);

  // Call the search API for single video upload
  const response = await callSearchApi(event, `/add-content/video/${userId}`, {
    method: 'POST',
    body: formData,
  });

  // Handle single video response structure
  const singleResponse = response as {
    message: string;
    video_id?: string;
    video_url?: string;
    status: string;
  };

  const success = singleResponse.status === 'success'
    || singleResponse.status === 'completed';
  const contentId = singleResponse.video_id || '';

  return {
    filename: video.filename,
    success,
    contentId,
    error: success ? undefined : singleResponse.message,
    size: video.size,
    contentType: video.contentType,
  };
}
