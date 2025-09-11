import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getHeader, getRouterParam } from 'h3';
import type { H3Event } from 'h3';
import { parseMultipart } from '~/server/utils/multipart';
import { callSearchApi } from '~/server/utils/searchApi';
import addContentHandler from '~/server/api/core/bkp/content/add.post';
import getContentHandler from '~/server/api/core/bkp/content/[id].get';

// Mock external dependencies
vi.mock('~/server/utils/multipart');
vi.mock('~/server/utils/searchApi');
vi.mock('h3', async () => {
  const actual = await vi.importActual('h3');
  return {
    ...actual,
    getHeader: vi.fn(),
    getRouterParam: vi.fn(),
    useRuntimeConfig: vi.fn(() => ({
      searchApiUrl: 'https://mock-api.com',
      searchApiKey: 'mock-api-key',
    })),
  };
});

// Mock global $fetch
const mockFetch = vi.fn();
global.$fetch = mockFetch;

const mockParseMultipart = vi.mocked(parseMultipart);
const mockCallSearchApi = vi.mocked(callSearchApi);
const mockGetHeader = vi.mocked(getHeader);
const mockGetRouterParam = vi.mocked(getRouterParam);

// Mock file data
const mockFiles = {
  filename: 'test.jpg',
  data: Buffer.from('test-image-data'),
  contentType: 'image/jpeg',
  size: 1024,
};

const mockVideoFile = {
  filename: 'test.mp4',
  data: Buffer.from('test-video-data'),
  contentType: 'video/mp4',
  size: 2048,
};

const mockApiResponse = {
  success: true,
  message: 'Files processed successfully',
  data: {
    totalFiles: 1,
    successfulFiles: 1,
    failedFiles: 0,
    files: [{
      filename: 'test.jpg',
      success: true,
      contentId: 'mock-content-id',
      size: 1024,
      contentType: 'image/jpeg',
    }],
  },
};

const mockContentItem = {
  id: 'mock-content-id',
  title: 'Test Content',
  description: 'Test description',
  url: 'https://example.com/content',
  contentType: 'image',
  createdAt: new Date(),
  updatedAt: new Date(),
};

beforeEach(() => {
  vi.clearAllMocks();
  mockGetHeader.mockImplementation((event: H3Event, name: string) => {
    if (name === 'content-type') return 'multipart/form-data';
    return undefined;
  });
});

describe('POST /api/core/content/add', () => {
  const createMockEvent = (overrides: Partial<H3Event> = {}): H3Event => ({
    method: 'POST',
    context: { auth: { user: { id: 'mock-user-id' } } },
    node: { req: { url: '/api/core/content/add' } },
    ...overrides,
  } as H3Event);

  describe('Happy Path', () => {
    it('should successfully process single image file', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [mockFiles],
        videos: [],
        otherFiles: [],
      });
      mockCallSearchApi.mockResolvedValueOnce(mockApiResponse);

      const response = await addContentHandler(mockEvent);

      expect(response.success).toBe(true);
      expect(response.data.successfulFiles).toBe(1);
      expect(response.data.failedFiles).toBe(0);
      expect(response.data.files).toHaveLength(1);
      expect(mockCallSearchApi).toHaveBeenCalledWith(
        mockEvent,
        '/add-content/image/mock-user-id',
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        }),
      );
    });

    it('should successfully process single video file', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [],
        videos: [mockVideoFile],
        otherFiles: [],
      });
      mockCallSearchApi.mockResolvedValueOnce(mockApiResponse);

      const response = await addContentHandler(mockEvent);

      expect(response.success).toBe(true);
      expect(mockCallSearchApi).toHaveBeenCalledWith(
        mockEvent,
        '/add-content/video/mock-user-id',
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        }),
      );
    });

    it('should successfully process multiple image files (batch)', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [mockFiles, mockFiles],
        videos: [],
        otherFiles: [],
      });
      mockCallSearchApi.mockResolvedValueOnce({
        ...mockApiResponse,
        data: {
          ...mockApiResponse.data,
          totalFiles: 2,
          successfulFiles: 2,
          files: [mockApiResponse.data.files[0], mockApiResponse.data.files[0]],
        },
      });

      const response = await addContentHandler(mockEvent);

      expect(response.success).toBe(true);
      expect(response.data.successfulFiles).toBe(2);
      expect(mockCallSearchApi).toHaveBeenCalledWith(
        mockEvent,
        '/add-content/image/batch/mock-user-id',
        expect.objectContaining({ method: 'POST' }),
      );
    });

    it('should process mixed image and video files', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [mockFiles],
        videos: [mockVideoFile],
        otherFiles: [],
      });
      mockCallSearchApi.mockResolvedValue(mockApiResponse);

      const response = await addContentHandler(mockEvent);

      expect(response.success).toBe(true);
      expect(mockCallSearchApi).toHaveBeenCalledTimes(2);
      expect(mockCallSearchApi).toHaveBeenCalledWith(
        mockEvent,
        '/add-content/image/mock-user-id',
        expect.objectContaining({ method: 'POST' }),
      );
      expect(mockCallSearchApi).toHaveBeenCalledWith(
        mockEvent,
        '/add-content/video/mock-user-id',
        expect.objectContaining({ method: 'POST' }),
      );
    });
  });

  describe('Validation Errors', () => {
    it('should reject non-POST requests', async () => {
      const mockEvent = createMockEvent({ method: 'GET' });

      await expect(addContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 405,
          statusMessage: 'Method not allowed. Only POST is supported.',
        }),
      );
    });

    it('should reject invalid content-type', async () => {
      const mockEvent = createMockEvent();
      mockGetHeader.mockImplementation((event: H3Event, name: string) => {
        if (name === 'content-type') return 'application/json';
        return undefined;
      });

      await expect(addContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage: 'Content-Type must be multipart/form-data',
        }),
      );
    });

    it('should reject request without authentication', async () => {
      const mockEvent = createMockEvent({ context: {} });

      await expect(addContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 401,
          statusMessage: 'Authentication required',
        }),
      );
    });

    it('should reject request with no valid files', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [],
        videos: [],
        otherFiles: [],
      });

      await expect(addContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage: 'No valid image or video files found',
        }),
      );
    });

    it('should reject unsupported file types', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [],
        videos: [],
        otherFiles: [{ filename: 'test.txt', data: Buffer.from('text'), contentType: 'text/plain', size: 100 }],
      });

      await expect(addContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage: 'Only image and video files are supported',
        }),
      );
    });
  });

  describe('External API Failures', () => {
    it('should handle search API failures gracefully', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [mockFiles],
        videos: [],
        otherFiles: [],
      });
      mockCallSearchApi.mockRejectedValueOnce(new Error('API Error'));

      const response = await addContentHandler(mockEvent);

      expect(response.success).toBe(true);
      expect(response.data.failedFiles).toBe(1);
      expect(response.data.files[0].success).toBe(false);
      expect(response.data.files[0].error).toBe('Failed to process image');
    });

    it('should handle partial failures in mixed uploads', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [mockFiles],
        videos: [mockVideoFile],
        otherFiles: [],
      });
      mockCallSearchApi
        .mockResolvedValueOnce(mockApiResponse) // Images succeed
        .mockRejectedValueOnce(new Error('Video processing failed')); // Videos fail

      const response = await addContentHandler(mockEvent);

      expect(response.success).toBe(true);
      expect(response.data.successfulFiles).toBe(1);
      expect(response.data.failedFiles).toBe(1);
      expect(response.data.files).toHaveLength(2);
    });
  });
});

describe('GET /api/core/content/:id', () => {
  const createMockEvent = (overrides: Partial<H3Event> = {}): H3Event => ({
    context: { auth: { user: { id: 'mock-user-id' } } },
    node: { req: { url: '/api/core/content/mock-id' } },
    ...overrides,
  } as H3Event);

  describe('Happy Path', () => {
    it('should successfully retrieve content by ID', async () => {
      const mockEvent = createMockEvent();
      mockGetRouterParam.mockReturnValueOnce('mock-content-id');
      mockFetch.mockResolvedValueOnce(mockContentItem);

      const response = await getContentHandler(mockEvent);

      expect(response.success).toBe(true);
      expect(response.data).toEqual(mockContentItem);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://mock-api.com/content/mock-content-id',
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'X-API-Key': 'mock-api-key',
          }),
        }),
      );
    });
  });

  describe('Validation Errors', () => {
    it('should reject request without content ID', async () => {
      const mockEvent = createMockEvent();
      mockGetRouterParam.mockReturnValueOnce(undefined);

      await expect(getContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage: 'Content ID is required',
        }),
      );
    });

    it('should reject request without authentication', async () => {
      const mockEvent = createMockEvent({ context: {} });
      mockGetRouterParam.mockReturnValueOnce('mock-content-id');

      await expect(getContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 401,
          statusMessage: 'Authentication required',
        }),
      );
    });
  });

  describe('External API Failures', () => {
    it('should handle content not found (404)', async () => {
      const mockEvent = createMockEvent();
      mockGetRouterParam.mockReturnValueOnce('non-existent-id');
      mockFetch.mockRejectedValueOnce({
        status: 404,
        statusCode: 404,
        message: 'Not Found',
      });

      await expect(getContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 404,
          statusMessage: 'Content not found',
        }),
      );
    });

    it('should handle unauthorized access (401)', async () => {
      const mockEvent = createMockEvent();
      mockGetRouterParam.mockReturnValueOnce('mock-content-id');
      mockFetch.mockRejectedValueOnce({
        status: 401,
        statusCode: 401,
        message: 'Unauthorized',
      });

      await expect(getContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 401,
          statusMessage: 'Unauthorized access to content',
        }),
      );
    });

    it('should handle general API errors', async () => {
      const mockEvent = createMockEvent();
      mockGetRouterParam.mockReturnValueOnce('mock-content-id');
      mockFetch.mockRejectedValueOnce({
        status: 500,
        statusCode: 500,
        message: 'Internal Server Error',
      });

      await expect(getContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 500,
        }),
      );
    });

    it('should handle unknown errors', async () => {
      const mockEvent = createMockEvent();
      mockGetRouterParam.mockReturnValueOnce('mock-content-id');
      mockFetch.mockRejectedValueOnce(new Error('Unknown error'));

      await expect(getContentHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 500,
          statusMessage: 'Internal server error',
        }),
      );
    });
  });
});

describe('POST /api/core/content/add-image', () => {
  const createMockEvent = (overrides: Partial<H3Event> = {}): H3Event => ({
    method: 'POST',
    context: { auth: { user: { id: 'mock-user-id' } } },
    node: { req: { url: '/api/core/content/add-image' } },
    ...overrides,
  } as H3Event);

  describe('Happy Path', () => {
    it('should successfully process single image file', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [mockFiles],
        videos: [],
        otherFiles: [],
      });
      mockCallSearchApi.mockResolvedValueOnce(mockApiResponse);

      const addImageHandler = (
        await import('~/server/api/core/bkp/content/add-image.post')
      ).default;
      const response = await addImageHandler(mockEvent);

      expect(response.success).toBe(true);
      expect(response.data.successfulFiles).toBe(1);
      expect(response.data.failedFiles).toBe(0);
      expect(response.data.files).toHaveLength(1);
      expect(mockCallSearchApi).toHaveBeenCalledWith(
        mockEvent,
        '/add-content/image/mock-user-id',
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        }),
      );
    });
  });

  describe('Validation Errors', () => {
    it('should reject non-POST requests', async () => {
      const mockEvent = createMockEvent({ method: 'GET' });
      const addImageHandler = (
        await import('~/server/api/core/bkp/content/add-image.post')
      ).default;

      await expect(addImageHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 405,
          statusMessage: 'Method not allowed. Only POST is supported.',
        }),
      );
    });

    it('should reject invalid content-type', async () => {
      const mockEvent = createMockEvent();
      mockGetHeader.mockImplementation((event: H3Event, name: string) => {
        if (name === 'content-type') return 'application/json';
        return undefined;
      });
      const addImageHandler = (
        await import('~/server/api/core/bkp/content/add-image.post')
      ).default;

      await expect(addImageHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage: 'Content-Type must be multipart/form-data',
        }),
      );
    });

    it('should reject request without authentication', async () => {
      const mockEvent = createMockEvent({ context: {} });
      const addImageHandler = (
        await import('~/server/api/core/bkp/content/add-image.post')
      ).default;

      await expect(addImageHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 401,
          statusMessage: 'Authentication required',
        }),
      );
    });

    it('should reject request with no image file', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [],
        videos: [],
        otherFiles: [],
      });
      const addImageHandler = (
        await import('~/server/api/core/bkp/content/add-image.post')
      ).default;

      await expect(addImageHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage: 'No image file found. Please upload an image file.',
        }),
      );
    });

    it('should reject multiple image files', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [mockFiles, mockFiles],
        videos: [],
        otherFiles: [],
      });
      const addImageHandler = (
        await import('~/server/api/core/bkp/content/add-image.post')
      ).default;

      await expect(addImageHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage: 'Only one image file is allowed. Please upload a single image.',
        }),
      );
    });

    it('should reject video files', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [],
        videos: [mockVideoFile],
        otherFiles: [],
      });
      const addImageHandler = (
        await import('~/server/api/core/bkp/content/add-image.post')
      ).default;

      await expect(addImageHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage:
            'Video files are not allowed. Please use /api/core/content/add-video for video uploads.',
        }),
      );
    });
  });
});

describe('POST /api/core/content/add-video', () => {
  const createMockEvent = (overrides: Partial<H3Event> = {}): H3Event => ({
    method: 'POST',
    context: { auth: { user: { id: 'mock-user-id' } } },
    node: { req: { url: '/api/core/content/add-video' } },
    ...overrides,
  } as H3Event);

  describe('Happy Path', () => {
    it('should successfully process single video file', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [],
        videos: [mockVideoFile],
        otherFiles: [],
      });
      mockCallSearchApi.mockResolvedValueOnce(mockApiResponse);

      const addVideoHandler = (
        await import('~/server/api/core/bkp/content/add-video.post')
      ).default;
      const response = await addVideoHandler(mockEvent);

      expect(response.success).toBe(true);
      expect(response.data.successfulFiles).toBe(1);
      expect(response.data.failedFiles).toBe(0);
      expect(response.data.files).toHaveLength(1);
      expect(mockCallSearchApi).toHaveBeenCalledWith(
        mockEvent,
        '/add-content/video/mock-user-id',
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        }),
      );
    });
  });

  describe('Validation Errors', () => {
    it('should reject non-POST requests', async () => {
      const mockEvent = createMockEvent({ method: 'GET' });
      const addVideoHandler = (
        await import('~/server/api/core/bkp/content/add-video.post')
      ).default;

      await expect(addVideoHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 405,
          statusMessage: 'Method not allowed. Only POST is supported.',
        }),
      );
    });

    it('should reject invalid content-type', async () => {
      const mockEvent = createMockEvent();
      mockGetHeader.mockImplementation((event: H3Event, name: string) => {
        if (name === 'content-type') return 'application/json';
        return undefined;
      });
      const addVideoHandler = (
        await import('~/server/api/core/bkp/content/add-video.post')
      ).default;

      await expect(addVideoHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage: 'Content-Type must be multipart/form-data',
        }),
      );
    });

    it('should reject request without authentication', async () => {
      const mockEvent = createMockEvent({ context: {} });
      const addVideoHandler = (
        await import('~/server/api/core/bkp/content/add-video.post')
      ).default;

      await expect(addVideoHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 401,
          statusMessage: 'Authentication required',
        }),
      );
    });

    it('should reject request with no video file', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [],
        videos: [],
        otherFiles: [],
      });
      const addVideoHandler = (
        await import('~/server/api/core/bkp/content/add-video.post')
      ).default;

      await expect(addVideoHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage: 'No video file found. Please upload a video file.',
        }),
      );
    });

    it('should reject multiple video files', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [],
        videos: [mockVideoFile, mockVideoFile],
        otherFiles: [],
      });
      const addVideoHandler = (
        await import('~/server/api/core/bkp/content/add-video.post')
      ).default;

      await expect(addVideoHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage: 'Only one video file is allowed. Please upload a single video.',
        }),
      );
    });

    it('should reject image files', async () => {
      const mockEvent = createMockEvent();
      mockParseMultipart.mockResolvedValueOnce({
        images: [mockFiles],
        videos: [],
        otherFiles: [],
      });
      const addVideoHandler = (
        await import('~/server/api/core/bkp/content/add-video.post')
      ).default;

      await expect(addVideoHandler(mockEvent)).rejects.toThrow(
        expect.objectContaining({
          statusCode: 400,
          statusMessage:
            'Image files are not allowed. Please use /api/core/content/add-image for image uploads.',
        }),
      );
    });
  });
});
