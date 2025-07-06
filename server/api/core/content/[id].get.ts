import { defineEventHandler, createError, getRouterParam } from 'h3';
import type { H3Event } from 'h3';
import { ContentItemSchema } from '~/server/api/schemas/content';
import { cleanUrl } from '~/utils';

/**
 * @openapi
 * /api/core/content/{id}:
 *   get:
 *     summary: Retrieve content by ID
 *     description: Fetches a specific content item by its unique identifier
 *     tags:
 *       - Content
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The unique identifier of the content item
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       '200':
 *         description: Content item retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     title:
 *                       type: string
 *                     description:
 *                       type: string
 *                       nullable: true
 *                     url:
 *                       type: string
 *                       format: uri
 *                     thumbnailUrl:
 *                       type: string
 *                       format: uri
 *                     contentType:
 *                       type: string
 *                       enum: [video, image, document]
 *                     fileSize:
 *                       type: integer
 *                       minimum: 1
 *                     duration:
 *                       type: number
 *                       minimum: 0
 *                     width:
 *                       type: integer
 *                       minimum: 1
 *                     height:
 *                       type: integer
 *                       minimum: 1
 *                     mimeType:
 *                       type: string
 *                     tags:
 *                       type: array
 *                       items:
 *                         type: string
 *                     metadata:
 *                       type: object
 *                       additionalProperties: true
 *                     score:
 *                       type: number
 *                       minimum: 0
 *                       maximum: 1
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       '400':
 *         description: Content ID is required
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
 *                   example: "Content ID is required"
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
 *       '404':
 *         description: Content not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 404
 *                 statusMessage:
 *                   type: string
 *                   example: "Content not found"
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
    // Extract id from event.context.params
    const id = getRouterParam(event, 'id');
    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Content ID is required',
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

    // Get runtime config for search API
    const runtimeConfig = useRuntimeConfig(event);
    const searchApiUrl = runtimeConfig.searchApiUrl;
    const searchApiKey = runtimeConfig.searchApiKey;

    if (!searchApiUrl) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Search API URL not configured',
      });
    }
    if (!searchApiKey) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Search API key not configured',
      });
    }

    // Call search API to get content by id
    const response = await $fetch(
      cleanUrl(`${searchApiUrl}/content/${id}`),
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': searchApiKey,
        },
      }
    );

    // Validate response with ContentItemSchema
    const content = ContentItemSchema.parse(response);

    // Return success response
    return {
      success: true,
      data: content,
    };
  } catch (error) {
    console.error('Error fetching content:', error);

    // Handle specific error types
    if (error instanceof Error) {
      const apiError = error as { statusCode?: number; status?: number; data?: unknown };
      
      // Handle 404 errors
      if (apiError.statusCode === 404 || apiError.status === 404) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Content not found',
        });
      }
      
      // Handle 401 errors
      if (apiError.statusCode === 401 || apiError.status === 401) {
        throw createError({
          statusCode: 401,
          statusMessage: 'Unauthorized access to content',
        });
      }
      
      // Handle other known status codes
      if (apiError.statusCode || apiError.status) {
        throw createError({
          statusCode: apiError.statusCode || apiError.status || 500,
          statusMessage: error.message || 'Failed to fetch content',
        });
      }
    }

    // Handle unknown errors
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error',
    });
  }
});
