import { defineEventHandler } from 'h3';
import type { H3Event } from 'h3';
import { callSearchApi } from '~/server/utils/searchApi';

export default defineEventHandler(async (event: H3Event) => {
  try {
    // For testing purposes, use a test user ID
    const userId = 'test-user-123';

    console.log('=== Search API Debug Test ===');
    console.log('User ID:', userId);

    // Test a simple GET request first
    console.log('Testing GET request to search API...');
    try {
      const getResponse = await callSearchApi(event, '/health', {
        method: 'GET',
      });
      console.log('GET response:', getResponse);
    } catch (getError) {
      console.error('GET request failed:', getError);
    }

    // Test the specific endpoint that's failing
    console.log('Testing POST request to add-content endpoint...');
    try {
      const postResponse = await callSearchApi(event, `/add-content/image/${userId}`, {
        method: 'POST',
        body: { test: 'data' },
        headers: {
          'Content-Type': 'application/json',
        },
      });
      console.log('POST response:', postResponse);
    } catch (postError) {
      console.error('POST request failed:', postError);
    }

    return {
      success: true,
      message: 'Debug test completed. Check server logs for details.',
    };
  } catch (error) {
    console.error('Debug test error:', error);
    throw error;
  }
});
