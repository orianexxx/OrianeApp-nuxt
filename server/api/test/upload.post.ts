import { defineEventHandler, getHeader } from 'h3';
import type { H3Event } from 'h3';

export default defineEventHandler(async (event: H3Event) => {
  console.log('=== Test Upload Endpoint ===');
  console.log('Request method:', event.method);
  console.log('Request URL:', event.node.req.url);
  console.log('Request headers:', getHeaders(event));

  const contentType = getHeader(event, 'content-type') || '';
  console.log('Content-Type header:', contentType);

  if (!contentType.includes('multipart/form-data')) {
    return {
      success: false,
      error: 'Content-Type must be multipart/form-data',
      contentType,
    };
  }

  try {
    // Try to read the raw body to see if we can access it
    const body = await readBody(event);
    console.log('Raw body type:', typeof body);
    console.log('Raw body keys:', body ? Object.keys(body) : 'null');

    return {
      success: true,
      message: 'Multipart data received successfully',
      contentType,
      bodyType: typeof body,
      bodyKeys: body ? Object.keys(body) : null,
    };
  } catch (error) {
    console.error('Error reading body:', error);
    return {
      success: false,
      error: 'Failed to read request body',
      contentType,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    };
  }
});
