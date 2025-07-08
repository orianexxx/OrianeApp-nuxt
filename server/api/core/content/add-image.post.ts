import { defineEventHandler, createError, getHeader } from 'h3';
import type { H3Event } from 'h3';
import { parseMultipart } from '~/server/utils/multipart';
import { callSearchApi } from '~/server/utils/searchApi';
import type { AddContentResponse, FileStatus } from '~/server/schemas/content';
import type { ParsedFile } from '~/server/utils/multipart';

/**
 * @openapi
 * /api/core/content/add-image:
 *   post:
 *     summary: Upload a single image file
 *     description: Upload one image file for content processing and embeddings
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
 *                 description: Single image file to upload
 *             required:
 *               - file
 *           encoding:
 *             file:
 *               contentType: image/*
 *     responses:
 *       '200':
 *         description: Image uploaded successfully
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
 *                   example: "Successfully processed image"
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
 *                   example: "Only one image file is allowed"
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
    console.log('=== Image Upload Debug Start ===');
    console.log('Request method:', event.method);
    console.log('Request URL:', event.node.req.url);
    console.log('Request headers:', getHeaders(event));

    // 1. Ensure method is POST and content-type contains multipart/form-data
    if (event.method !== 'POST') {
      throw createError({
        statusCode: 405,
        statusMessage: 'Method not allowed. Only POST is supported.',
      });
    }

    const contentType = getHeader(event, 'content-type') || '';
    console.log('Content-Type header:', contentType);

    if (!contentType.includes('multipart/form-data')) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Content-Type must be multipart/form-data',
      });
    }

    // Retrieve userId from event.context.auth.user.id (throw 401 if missing)
    const userId = event.context.auth?.user?.id;
    console.log('User ID:', userId);

    if (!userId) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Authentication required',
      });
    }

    // 2. Use parseMultipart utility to separate images/videos
    console.log('Parsing multipart data...');
    let images: ParsedFile[] = [];
    let videos: ParsedFile[] = [];
    let otherFiles: ParsedFile[] = [];

    try {
      const parsedData = await parseMultipart(event);
      images = parsedData.images;
      videos = parsedData.videos;
      otherFiles = parsedData.otherFiles;
    } catch (parseError) {
      console.error('Error parsing multipart data:', parseError);
      throw createError({
        statusCode: 400,
        statusMessage: 'Failed to parse uploaded file. Please try again.',
      });
    }

    console.log('Parsed files:', {
      imagesCount: images.length,
      videosCount: videos.length,
      otherFilesCount: otherFiles.length,
    });

    // Check if we have exactly one image file
    if (images.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'No image file found. Please upload an image file.',
      });
    }

    if (images.length > 1) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Only one image file is allowed. Please upload a single image.',
      });
    }

    // Reject videos and other file types
    if (videos.length > 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Video files are not allowed. Please use '
          + '/api/core/content/add-video for video uploads.',
      });
    }

    if (otherFiles.length > 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Only image files are supported.',
      });
    }

    // 3. Process the single image
    const image = images[0];
    console.log('Image details:', {
      filename: image.filename,
      contentType: image.contentType,
      size: image.size,
      dataLength: image.data.length,
    });

    // Check file size to prevent 413 errors (100MB limit)
    const maxFileSize = 100 * 1024 * 1024; // 100MB
    if (image.size > maxFileSize) {
      throw createError({
        statusCode: 400,
        statusMessage: `File too large. Maximum size is 100MB. Your file is 
          ${(image.size / (1024 * 1024)).toFixed(1)}MB.`,
        data: {
          filename: image.filename,
          size: image.size,
          maxSize: maxFileSize,
        },
      });
    }

    const startTime = Date.now();

    try {
      const result = await processSingleImage(event, image, userId);
      const processingTime = (Date.now() - startTime) / 1000;

      // 4. Return success response
      const response: AddContentResponse = {
        success: true,
        message: 'Successfully processed image',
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
      console.error('Error processing image:', error);

      // Extract more detailed error information
      let errorMessage = 'Failed to process image';
      if (error && typeof error === 'object') {
        // Handle H3 errors (from handleApiError)
        if ('statusMessage' in error && typeof error.statusMessage === 'string') {
          errorMessage = error.statusMessage;
        } else if ('message' in error && typeof error.message === 'string') {
          errorMessage = error.message;
        }

        // Try to extract detailed error from data field
        if ('data' in error && error.data) {
          if (typeof error.data === 'string') {
            errorMessage = error.data;
          } else if (typeof error.data === 'object') {
            const errorData = error.data as Record<string, unknown>;
            if (errorData.message && typeof errorData.message === 'string') {
              errorMessage = errorData.message;
            } else if (errorData.detail && typeof errorData.detail === 'string') {
              errorMessage = errorData.detail;
            } else if (errorData.error && typeof errorData.error === 'string') {
              errorMessage = errorData.error;
            }
          }
        }

        // Log the full error structure for debugging
        console.error('Full error structure:', JSON.stringify(error, null, 2));
      }

      const result: FileStatus = {
        filename: image.filename,
        success: false,
        error: errorMessage,
        size: image.size,
        contentType: image.contentType,
      };

      const processingTime = (Date.now() - startTime) / 1000;

      const response: AddContentResponse = {
        success: false,
        message: errorMessage,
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
    console.error('Error in add-image endpoint:', error);

    // Re-throw H3 errors
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error;
    }

    // Log the full error for debugging
    console.error('Full error structure:', JSON.stringify(error, null, 2));

    // Handle unknown errors
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error',
    });
  }
});

// Helper function to process a single image
async function processSingleImage(
  event: H3Event,
  image: ParsedFile,
  userId: string,
): Promise<FileStatus> {
  console.log('=== processSingleImage Debug Start ===');

  // Build FormData for single image upload
  const formData = new FormData();
  // Use File instead of Blob for Bun compatibility
  const file = new File([image.data], image.filename, { type: image.contentType });
  formData.append('file', file);

  // Debug logging
  console.log('Image upload details:', {
    filename: image.filename,
    contentType: image.contentType,
    size: image.size,
    userId,
    blobSize: file.size,
    blobType: file.type,
  });

  // Debug FormData contents
  console.log('FormData contents:');
  for (const [key, value] of formData.entries()) {
    console.log(`  ${key}:`, {
      type: typeof value,
      size: value instanceof Blob ? value.size : 'N/A',
      name: value instanceof File ? value.name : 'N/A',
    });
  }

  console.log('Calling search API...');
  console.log('FormData details for search API:');
  console.log('  - Image blob size:', file.size);
  console.log('  - Image blob type:', file.type);
  console.log('  - Image filename:', image.filename);

  // Call the search API for single image upload
  const response = await callSearchApi(event, `/add-content/image/${userId}`, {
    method: 'POST',
    body: formData,
  });

  console.log('Search API response:', response);

  // Handle single image response structure
  const singleResponse = response as {
    message: string;
    image_id?: string;
    image_url?: string;
    status: string;
  };

  const success = singleResponse.status === 'success'
    || singleResponse.status === 'completed';
  const contentId = singleResponse.image_id || '';

  console.log('Processed response:', {
    success,
    contentId,
    message: singleResponse.message,
    status: singleResponse.status,
  });

  return {
    filename: image.filename,
    success,
    contentId,
    error: success ? undefined : singleResponse.message,
    size: image.size,
    contentType: image.contentType,
  };
}
