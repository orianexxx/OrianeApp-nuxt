import { readFileSync } from 'fs';
import { join } from 'path';
import { defineEventHandler, createError, setHeader } from 'h3';

export default defineEventHandler(async (event) => {
  try {
    const openApiPath = join(process.cwd(), 'server/api/docs/openapi.json');
    const openApiContent = readFileSync(openApiPath, 'utf-8');

    setHeader(event, 'Content-Type', 'application/json');
    return JSON.parse(openApiContent);
  } catch (error) {
    console.error('Error reading OpenAPI file:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load OpenAPI specification',
    });
  }
});
