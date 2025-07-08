import { defineEventHandler } from 'h3';
import type { H3Event } from 'h3';
import { callSearchApi } from '~/server/utils/searchApi';

export default defineEventHandler(async (event: H3Event) => {
  try {
    // For testing purposes, use a test user ID
    const userId = 'test-user-123';

    console.log('=== Upload Test Start ===');
    console.log('User ID:', userId);

    // Create a test image blob (small PNG)
    const testImageData = new Uint8Array([
      0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG header
      0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // 1x1 pixel
      0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, // bit depth, color type, etc.
      0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41, // IDAT chunk
      0x54, 0x08, 0x99, 0x01, 0x01, 0x00, 0x00, 0xFF, // compressed data
      0xFF, 0x00, 0x00, 0x00, 0x02, 0x00, 0x01, 0xE2, // more data
      0x21, 0xBC, 0x33, 0x00, 0x00, 0x00, 0x00, 0x49, // IEND chunk
      0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82,
    ]);

    // Simulate the same flow as the actual upload endpoint
    console.log('Creating test file object...');
    const testFile = {
      filename: 'test-image.png',
      data: Buffer.from(testImageData),
      contentType: 'image/png',
      size: testImageData.length,
    };

    console.log('Test file details:', {
      filename: testFile.filename,
      contentType: testFile.contentType,
      size: testFile.size,
      dataLength: testFile.data.length,
    });

    // Build FormData exactly like the actual upload endpoint
    const formData = new FormData();
    const blob = new Blob([testFile.data], { type: testFile.contentType });
    formData.append('file', blob, testFile.filename);

    console.log('FormData details for search API:');
    console.log('  - Image blob size:', blob.size);
    console.log('  - Image blob type:', blob.type);
    console.log('  - Image filename:', testFile.filename);

    console.log('Calling search API with test image...');
    const response = await callSearchApi(event, `/add-content/image/${userId}`, {
      method: 'POST',
      body: formData,
    });

    console.log('Search API response:', response);

    return {
      success: true,
      message: 'Test upload completed successfully',
      response,
    };
  } catch (error) {
    console.error('Upload test error:', error);

    // Extract detailed error information
    let errorMessage = 'Unknown error';
    let errorDetails = null;

    if (error && typeof error === 'object') {
      if ('statusMessage' in error && typeof error.statusMessage === 'string') {
        errorMessage = error.statusMessage;
      } else if ('message' in error && typeof error.message === 'string') {
        errorMessage = error.message;
      }

      if ('data' in error) {
        errorDetails = error.data;
      }
    }

    return {
      success: false,
      message: errorMessage,
      errorDetails,
      fullError: JSON.stringify(error, null, 2),
    };
  }
});
