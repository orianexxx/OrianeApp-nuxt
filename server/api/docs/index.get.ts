import { defineEventHandler } from 'h3';
import type { H3Event } from 'h3';

export default defineEventHandler(async (event: H3Event) => {
  // Get the OpenAPI spec - either from Nitro's auto-generation or fallback to static file
  let openApiSpec;

  try {
    // Try to get auto-generated OpenAPI spec from Nitro
    const runtimeConfig = useRuntimeConfig(event);
    const baseUrl = runtimeConfig.public?.appUrl || 'http://localhost:3000';

    // If Nitro has generated the spec, use it, otherwise use the static file
    // For now, we'll use the static file and enhance it
    openApiSpec = {
      openapi: '3.0.0',
      info: {
        title: 'Oriane API',
        description: 'Complete API documentation for the Oriane video search and analysis platform',
        version: '1.0.0',
        contact: {
          name: 'Oriane API Support',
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
            description: 'JWT token from AWS Cognito authentication',
          },
          ApiKeyAuth: {
            type: 'apiKey',
            in: 'header',
            name: 'X-API-Key',
            description: 'API key for programmatic access',
          },
        },
        schemas: {
          Error: {
            type: 'object',
            properties: {
              statusCode: {
                type: 'integer',
              },
              statusMessage: {
                type: 'string',
              },
              data: {
                type: 'object',
              },
            },
          },
          User: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              organizationId: {
                type: 'string',
                nullable: true,
              },
              cognitoSub: {
                type: 'string',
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
            description: 'Authenticate user with email and password',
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
                      },
                      pass: {
                        type: 'string',
                        minLength: 8,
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
                        success: { type: 'boolean' },
                        tokens: {
                          type: 'object',
                          properties: {
                            accessToken: { type: 'string' },
                            refreshToken: { type: 'string' },
                            idToken: { type: 'string' },
                          },
                        },
                      },
                    },
                  },
                },
              },
              401: {
                description: 'Invalid credentials',
                $ref: '#/components/schemas/Error',
              },
            },
          },
        },
        '/api/core/search/text': {
          post: {
            summary: 'Text-based Video Search',
            description: 'Search for videos using natural language text queries',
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
                      },
                      limit: {
                        type: 'integer',
                        minimum: 1,
                        maximum: 100,
                        default: 50,
                        description: 'Maximum number of results',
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
                        success: { type: 'boolean' },
                        data: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              video_id: { type: 'string' },
                              avg_score: { type: 'number' },
                              max_score: { type: 'number' },
                              video_path: { type: 'string' },
                              frames: { type: 'array' },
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
        '/api/core/content/add': {
          post: {
            summary: 'Upload Content',
            description: 'Upload video or image files for processing',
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
                      },
                    },
                  },
                },
              },
            },
            responses: {
              200: {
                description: 'Upload successful',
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
              },
            },
          },
          post: {
            summary: 'Create API Key',
            description: 'Create a new API key',
            tags: ['API Keys'],
            security: [{ BearerAuth: [] }],
            responses: {
              200: {
                description: 'API key created',
              },
            },
          },
        },
      },
    };
  } catch (error) {
    console.error('Error loading OpenAPI spec:', error);
    // Fallback to basic spec if there's an error
    openApiSpec = {
      openapi: '3.0.0',
      info: {
        title: 'Oriane API',
        version: '1.0.0',
      },
      paths: {},
    };
  }

  // Return Scalar HTML with the OpenAPI spec embedded
  const scalarHtml = `<!DOCTYPE html>
<html>
<head>
  <title>Oriane API Documentation</title>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body {
      margin: 0;
      padding: 0;
    }
  </style>
</head>
<body>
  <script
    id="api-reference"
    data-url="/api/docs/openapi.json"
    data-configuration='{
      "theme": "default",
      "layout": "modern",
      "defaultHttpClient": {
        "targetKey": "javascript",
        "clientKey": "fetch"
      },
      "authentication": {
        "preferredSecurityScheme": "BearerAuth",
        "defaultOpenAPIKey": "BearerAuth"
      },
      "spec": {
        "url": "/api/docs/openapi.json"
      }
    }'></script>
  <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference@latest"></script>
</body>
</html>`;

  // Set proper headers
  setHeader(event, 'Content-Type', 'text/html');
  setHeader(event, 'Cache-Control', 'no-cache');

  return scalarHtml;
});
