import { z } from 'zod';

// API Key request schemas
export const CreateApiKeyRequestSchema = z.object({
  name: z.string().min(1, 'API key name is required').max(100, 'Name too long'),
  description: z.string().max(500, 'Description too long').optional(),
  expiresAt: z.string().datetime().optional(),
  permissions: z.array(z.enum(['read', 'write', 'admin'])).optional().default(['read']),
});

export const UpdateApiKeyRequestSchema = z.object({
  name: z.string().min(1, 'API key name is required')
    .max(100, 'Name too long').optional(),
  description: z.string().max(500, 'Description too long').optional(),
  disabled: z.boolean().optional(),
  expiresAt: z.string().datetime().optional(),
});

export const TestApiKeyRequestSchema = z.object({
  apiKey: z.string().min(1, 'API key is required'),
  testEndpoint: z.enum(['search', 'content', 'credits']).optional().default('search'),
});

// API Key response schemas
export const ApiKeySchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  identifier: z.string(),
  name: z.string().nullable(),
  description: z.string().nullable(),
  disabled: z.boolean(),
  revoked: z.boolean(),
  expiresAt: z.date().nullable(),
  lastUsed: z.date().nullable(),
  createdAt: z.date(),
  permissions: z.array(z.string()).optional(),
});

export const CreateApiKeyResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    apiKey: ApiKeySchema,
    secretKey: z.string(), // Only returned on creation
  }),
});

export const ApiKeyListResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    apiKeys: z.array(ApiKeySchema),
    total: z.number().int().min(0),
  }),
});

export const ApiKeyResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    apiKey: ApiKeySchema,
  }),
});

export const TestApiKeyResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    isValid: z.boolean(),
    permissions: z.array(z.string()),
    lastUsed: z.date().nullable(),
    expiresAt: z.date().nullable(),
    testResult: z.record(z.unknown()).optional(),
  }),
});

// Type inference
export type CreateApiKeyRequest = z.infer<typeof CreateApiKeyRequestSchema>;
export type UpdateApiKeyRequest = z.infer<typeof UpdateApiKeyRequestSchema>;
export type TestApiKeyRequest = z.infer<typeof TestApiKeyRequestSchema>;

export type ApiKey = z.infer<typeof ApiKeySchema>;
export type CreateApiKeyResponse = z.infer<typeof CreateApiKeyResponseSchema>;
export type ApiKeyListResponse = z.infer<typeof ApiKeyListResponseSchema>;
export type ApiKeyResponse = z.infer<typeof ApiKeyResponseSchema>;
export type TestApiKeyResponse = z.infer<typeof TestApiKeyResponseSchema>;
