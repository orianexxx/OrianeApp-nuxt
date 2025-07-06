import { z } from 'zod';

// Content item schema - fields returned by search API
export const ContentItemSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string().nullable(),
  url: z.string().url(),
  thumbnailUrl: z.string().url().optional(),
  contentType: z.enum(['video', 'image', 'document']),
  fileSize: z.number().int().positive().optional(),
  duration: z.number().positive().optional(), // for video content
  width: z.number().int().positive().optional(), // for image/video content
  height: z.number().int().positive().optional(), // for image/video content
  mimeType: z.string().optional(),
  tags: z.array(z.string()).optional(),
  metadata: z.record(z.unknown()).optional(),
  score: z.number().min(0).max(1).optional(), // relevance score when from search
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Individual file status for add content response
export const FileStatusSchema = z.object({
  filename: z.string(),
  success: z.boolean(),
  contentId: z.string().uuid().optional(), // present if success is true
  error: z.string().optional(), // present if success is false
  size: z.number().int().positive().optional(),
  contentType: z.string().optional(),
});

// Add content response schema - success/per-file status
export const AddContentResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    totalFiles: z.number().int().min(0),
    successfulFiles: z.number().int().min(0),
    failedFiles: z.number().int().min(0),
    files: z.array(FileStatusSchema),
    processingTime: z.number().positive().optional(),
  }),
});

// Additional schemas for content operations
export const AddContentRequestSchema = z.object({
  files: z.array(z.object({
    filename: z.string().min(1),
    content: z.string().min(1), // base64 encoded content or file path
    contentType: z.string().optional(),
    tags: z.array(z.string()).optional(),
    metadata: z.record(z.unknown()).optional(),
  })).min(1, 'At least one file is required'),
  overwrite: z.boolean().optional().default(false),
});

export const ContentListResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    items: z.array(ContentItemSchema),
    total: z.number().int().min(0),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
    hasNextPage: z.boolean(),
  }),
});

export const ContentDetailsResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    content: ContentItemSchema,
  }),
});

// Type inference exports
export type ContentItem = z.infer<typeof ContentItemSchema>;
export type FileStatus = z.infer<typeof FileStatusSchema>;
export type AddContentResponse = z.infer<typeof AddContentResponseSchema>;
export type AddContentRequest = z.infer<typeof AddContentRequestSchema>;
export type ContentListResponse = z.infer<typeof ContentListResponseSchema>;
export type ContentDetailsResponse = z.infer<typeof ContentDetailsResponseSchema>;
