import { defineEventHandler } from 'h3';
import type { H3Event } from 'h3';

export default defineEventHandler(async (event: H3Event) => {
  const runtimeConfig = useRuntimeConfig(event);

  return {
    searchApiUrl: runtimeConfig.searchApiUrl ? 'Configured' : 'NOT CONFIGURED',
    searchApiKey: runtimeConfig.searchApiKey ? 'Configured' : 'NOT CONFIGURED',
    hasSearchApiUrl: !!runtimeConfig.searchApiUrl,
    hasSearchApiKey: !!runtimeConfig.searchApiKey,
    searchApiUrlPreview: runtimeConfig.searchApiUrl
      ? `${runtimeConfig.searchApiUrl.substring(0, 30)}...`
      : 'undefined',
  };
});
