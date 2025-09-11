import { defineEventHandler } from 'h3';
import type { H3Event } from 'h3';

export default defineEventHandler(async (event: H3Event) => {
  const runtimeConfig = useRuntimeConfig(event);
  const baseUrl = runtimeConfig.public?.appUrl || 'http://localhost:3000';

  // Comprehensive OpenAPI specification for your API
  const openApiSpec = {
    openapi: '3.0.0',
    info: {
      title: 'Oriane API',
      description: `Complete API documentation for the Oriane video search
        and analysis platform. This API provides video upload, AI-powered search,
        user management, and credit tracking capabilities.`,
      version: '1.0.0',
      contact: {
        name: 'Oriane API Support',
        url: 'https://github.com/your-org/oriane-app',
      },
      license: {
        name: 'MIT',
      },
    },
    servers: [
      {
        url: baseUrl,
        description: 'Current server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: `JWT token from AWS Cognito authentication.
            Include in Authorization header as 'Bearer {token}'`,
        },
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: `API key for programmatic access.
            Create via the API Keys management interface.`,
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            statusCode: {
              type: 'integer',
              description: 'HTTP status code',
            },
            statusMessage: {
              type: 'string',
              description: 'Error message',
            },
            data: {
              type: 'object',
              description: 'Additional error details',
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              description: 'Success message',
            },
            data: {
              type: 'object',
              description: 'Response data',
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'User ID',
            },
            organizationId: {
              type: 'string',
              nullable: true,
              description: 'Organization ID if user belongs to one',
            },
            cognitoSub: {
              type: 'string',
              description: 'AWS Cognito subject ID',
            },
            firstName: {
              type: 'string',
              nullable: true,
            },
            lastName: {
              type: 'string',
              nullable: true,
            },
            email: {
              type: 'string',
              format: 'email',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        SearchResult: {
          type: 'object',
          properties: {
            video_id: {
              type: 'string',
              description: 'Unique video identifier',
            },
            avg_score: {
              type: 'number',
              description: 'Average relevance score',
            },
            max_score: {
              type: 'number',
              description: 'Maximum relevance score',
            },
            video_path: {
              type: 'string',
              description: 'Signed S3 URL for video access',
            },
            frames: {
              type: 'array',
              description: 'Matching video frames',
              items: {
                type: 'object',
                properties: {
                  frame_id: { type: 'string' },
                  timestamp: { type: 'number' },
                  score: { type: 'number' },
                  url: { type: 'string' },
                },
              },
            },
            responsed_in: {
              type: 'number',
              description: 'Response time in seconds',
            },
          },
        },
        ApiKey: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            userId: {
              type: 'string',
              format: 'uuid',
            },
            identifier: {
              type: 'string',
              description: 'API key identifier (public part)',
            },
            name: {
              type: 'string',
              nullable: true,
            },
            disabled: {
              type: 'boolean',
            },
            revoked: {
              type: 'boolean',
            },
            expiresAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
            },
            lastUsed: {
              type: 'string',
              format: 'date-time',
              nullable: true,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
      },
    },
    paths: {
      '/api/app/auth/login': {
        post: {
          summary: 'User Login',
          description: 'Authenticate user with email and password using AWS Cognito',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'pass'],
                  properties: {
                    email: {
                      type: 'string',
                      format: 'email',
                      description: 'User\'s email address',
                    },
                    pass: {
                      type: 'string',
                      minLength: 8,
                      description: 'User\'s password',
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Login successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      tokens: {
                        type: 'object',
                        properties: {
                          accessToken: { type: 'string' },
                          refreshToken: { type: 'string' },
                          idToken: { type: 'string' },
                        },
                      },
                      user: { $ref: '#/components/schemas/User' },
                    },
                  },
                },
              },
            },
            401: {
              description: 'Invalid credentials',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' },
                },
              },
            },
          },
        },
      },
      '/api/app/auth/signup': {
        post: {
          summary: 'User Signup',
          description: 'Register a new user account',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'pass'],
                  properties: {
                    email: {
                      type: 'string',
                      format: 'email',
                      description: 'User\'s email address',
                    },
                    pass: {
                      type: 'string',
                      minLength: 8,
                      description: 'User\'s password (minimum 8 characters)',
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Signup successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      message: { type: 'string' },
                      userConfirmed: { type: 'boolean' },
                      userSub: { type: 'string' },
                      codeDeliveryDetails: { type: 'object' },
                    },
                  },
                },
              },
            },
            400: {
              description: 'Bad request - validation error',
            },
            409: {
              description: 'Conflict - user already exists',
            },
          },
        },
      },
      '/api/core/search/text': {
        post: {
          summary: 'Text-based Video Search',
          description: `Search for videos using natural language text queries.
            Uses AI to find relevant video content and frames.`,
          tags: ['Search'],
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['prompt'],
                  properties: {
                    prompt: {
                      type: 'string',
                      minLength: 1,
                      description: 'Search query text',
                      example: 'person walking with a dog',
                    },
                    limit: {
                      type: 'integer',
                      minimum: 1,
                      maximum: 100,
                      default: 50,
                      description: 'Maximum number of results to return',
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Search results',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/SearchResult' },
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: 'Bad request - invalid parameters',
            },
            401: {
              description: 'Authentication required',
            },
          },
        },
      },
      '/api/core/search/image': {
        post: {
          summary: 'Image-based Search (by user image)',
          description: 'Search for relevant videos using a previously ingested user image',
          tags: ['Search'],
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['image_id'],
                  properties: {
                    image_id: { type: 'string', description: 'Previously ingested image ID' },
                    limit: { type: 'integer', minimum: 1, maximum: 100, default: 50 },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Search results',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/SearchResult' },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Bad request - invalid parameters' },
            401: { description: 'Authentication required' },
          },
        },
      },
      '/api/core/search/video': {
        post: {
          summary: 'Video-based Search (by user video)',
          description: 'Search within a specific user video using its ingested ID',
          tags: ['Search'],
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['video_id'],
                  properties: {
                    video_id: { type: 'string', description: 'Previously ingested video ID' },
                    limit: { type: 'integer', minimum: 1, maximum: 100, default: 50 },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Search results',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/SearchResult' },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Bad request - invalid parameters' },
            401: { description: 'Authentication required' },
          },
        },
      },
      '/api/core/ingest/image': {
        post: {
          summary: 'Ingest user image(s)',
          description: 'Upload one or more images for ingestion under the authenticated user',
          tags: ['Content'],
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  oneOf: [
                    {
                      type: 'object',
                      properties: {
                        file: { type: 'string', format: 'binary' },
                      },
                      required: ['file'],
                    },
                    {
                      type: 'object',
                      properties: {
                        files: {
                          type: 'array',
                          items: { type: 'string', format: 'binary' },
                        },
                      },
                      required: ['files'],
                    },
                  ],
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Ingestion result summary',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      message: { type: 'string' },
                      data: {
                        type: 'object',
                        properties: {
                          totalFiles: { type: 'integer' },
                          successfulFiles: { type: 'integer' },
                          failedFiles: { type: 'integer' },
                          files: {
                            type: 'array',
                            items: {
                              type: 'object',
                              properties: {
                                filename: { type: 'string' },
                                success: { type: 'boolean' },
                                contentId: { type: 'string' },
                                error: { type: 'string', nullable: true },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Bad request - invalid content type or no files' },
            401: { description: 'Authentication required' },
            405: { description: 'Method not allowed' },
          },
        },
      },
      '/api/core/ingest/video': {
        post: {
          summary: 'Ingest user video(s)',
          description: 'Upload one or more videos for ingestion under the authenticated user',
          tags: ['Content'],
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  oneOf: [
                    {
                      type: 'object',
                      properties: {
                        file: { type: 'string', format: 'binary' },
                      },
                      required: ['file'],
                    },
                    {
                      type: 'object',
                      properties: {
                        files: {
                          type: 'array',
                          items: { type: 'string', format: 'binary' },
                        },
                      },
                      required: ['files'],
                    },
                  ],
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Ingestion result summary',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      message: { type: 'string' },
                      data: {
                        type: 'object',
                        properties: {
                          totalFiles: { type: 'integer' },
                          successfulFiles: { type: 'integer' },
                          failedFiles: { type: 'integer' },
                          files: {
                            type: 'array',
                            items: {
                              type: 'object',
                              properties: {
                                filename: { type: 'string' },
                                success: { type: 'boolean' },
                                contentId: { type: 'string' },
                                error: { type: 'string', nullable: true },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Bad request - invalid content type or no files' },
            401: { description: 'Authentication required' },
            405: { description: 'Method not allowed' },
          },
        },
      },
      '/api/core/ingest/text': {
        post: {
          summary: 'Ingest text content',
          description: 'Create a text item for the authenticated user',
          tags: ['Content'],
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['text'],
                  properties: {
                    text: { type: 'string', minLength: 1 },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Text ingested',
            },
            400: { description: 'Invalid request body' },
            401: { description: 'Authentication required' },
            405: { description: 'Method not allowed' },
          },
        },
      },
      '/api/core/content/add': {
        post: {
          summary: 'Upload Content',
          description: `Upload video or image files for processing and
            embedding generation`,
          tags: ['Content'],
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  properties: {
                    files: {
                      type: 'array',
                      items: {
                        type: 'string',
                        format: 'binary',
                      },
                      description: 'Video or image files to upload',
                    },
                  },
                  required: ['files'],
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Upload successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      message: { type: 'string' },
                      data: {
                        type: 'object',
                        properties: {
                          totalFiles: { type: 'integer' },
                          successfulFiles: { type: 'integer' },
                          failedFiles: { type: 'integer' },
                          files: {
                            type: 'array',
                            items: {
                              type: 'object',
                              properties: {
                                filename: { type: 'string' },
                                success: { type: 'boolean' },
                                contentId: { type: 'string' },
                                error: { type: 'string', nullable: true },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/core/content/{id}': {
        get: {
          summary: 'Get Content by ID',
          description: `Retrieve a specific content item by its unique 
            identifier`,
          tags: ['Content'],
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [
            {
              in: 'path',
              name: 'id',
              required: true,
              description: 'Content ID',
              schema: {
                type: 'string',
                format: 'uuid',
              },
            },
          ],
          responses: {
            200: {
              description: 'Content retrieved successfully',
            },
            404: {
              description: 'Content not found',
            },
          },
        },
      },
      '/api/app/keys': {
        get: {
          summary: 'List API Keys',
          description: 'Get all API keys for the authenticated user',
          tags: ['API Keys'],
          security: [{ BearerAuth: [] }],
          responses: {
            200: {
              description: 'List of API keys',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/ApiKey' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/app/keys/create': {
        post: {
          summary: 'Create API Key',
          description: 'Create a new API key for programmatic access',
          tags: ['API Keys'],
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name'],
                  properties: {
                    name: {
                      type: 'string',
                      minLength: 1,
                      maxLength: 100,
                      description: 'API key name',
                    },
                    description: {
                      type: 'string',
                      maxLength: 500,
                      description: 'Optional description',
                    },
                    expiresAt: {
                      type: 'string',
                      format: 'date-time',
                      description: 'Optional expiration date',
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'API key created successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          apiKey: { $ref: '#/components/schemas/ApiKey' },
                          secretKey: {
                            type: 'string',
                            description: 'Secret key (only returned once)',
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/core/credits/balance': {
        get: {
          summary: 'Get Credit Balance',
          description: 'Get the current credit balance for the user\'s organization',
          tags: ['Credits'],
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          responses: {
            200: {
              description: 'Credit balance',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          balance: { type: 'number' },
                          organizationId: { type: 'string' },
                          updatedAt: { type: 'string', format: 'date-time' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/core/credits/transactions': {
        get: {
          summary: 'Get Credit Transactions',
          description: 'Get credit transaction history for the user\'s organization',
          tags: ['Credits'],
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          responses: {
            200: {
              description: 'Transaction history',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and account management',
      },
      {
        name: 'Search',
        description: 'AI-powered video search capabilities',
      },
      {
        name: 'Content',
        description: 'Video and image content management',
      },
      {
        name: 'API Keys',
        description: 'API key management for programmatic access',
      },
      {
        name: 'Credits',
        description: 'Credit system and usage tracking',
      },
    ],
  };

  // Set proper headers
  setHeader(event, 'Content-Type', 'application/json');
  setHeader(event, 'Cache-Control', 'no-cache');

  return openApiSpec;
});
