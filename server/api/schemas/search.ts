import { z } from 'zod';

// Search request schemas
export const TextSearchRequestSchema = z.object({
  query: z.string().min(1, 'Search query is required'),
  limit: z.number().int().positive().max(100).optional().default(10),
  offset: z.number().int().min(0).optional().default(0),
  filters: z.object({
    dateRange: z.object({
      from: z.string().datetime().optional(),
      to: z.string().datetime().optional(),
    }).optional(),
    contentType: z.enum(['video', 'image', 'document']).optional(),
    tags: z.array(z.string()).optional(),
  }).optional(),
});

export const ContentSearchRequestSchema = z.object({
  searchType: z.enum(['text', 'image', 'similarity']),
  query: z.string().min(1, 'Search query is required'),
  imageUrl: z.string().url().optional(),
  limit: z.number().int().positive().max(100).optional().default(10),
  offset: z.number().int().min(0).optional().default(0),
});

export const RefreshMetadataRequestSchema = z.object({
  contentIds: z.array(z.string().uuid()).min(1, 'At least one content ID is required'),
  force: z.boolean().optional().default(false),
});

// Search response schemas
export const SearchResultItemSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string().nullable(),
  url: z.string().url(),
  thumbnailUrl: z.string().url().optional(),
  contentType: z.enum(['video', 'image', 'document']),
  score: z.number().min(0).max(1),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const SearchResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    results: z.array(SearchResultItemSchema),
    total: z.number().int().min(0),
    limit: z.number().int().positive(),
    offset: z.number().int().min(0),
    hasMore: z.boolean(),
    searchTime: z.number().positive(),
  }),
});

export const SearchResultsResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    sessionId: z.string().uuid(),
    results: z.array(SearchResultItemSchema),
    query: z.string(),
    total: z.number().int().min(0),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
    hasNextPage: z.boolean(),
  }),
});

// Type inference
export type TextSearchRequest = z.infer<typeof TextSearchRequestSchema>;
export type ContentSearchRequest = z.infer<typeof ContentSearchRequestSchema>;
export type RefreshMetadataRequest = z.infer<typeof RefreshMetadataRequestSchema>;

export type SearchResultItem = z.infer<typeof SearchResultItemSchema>;
export type SearchResponse = z.infer<typeof SearchResponseSchema>;
export type SearchResultsResponse = z.infer<typeof SearchResultsResponseSchema>;
