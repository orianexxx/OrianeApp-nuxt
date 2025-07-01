# Search Implementation Documentation

## Overview

This implementation provides a complete search functionality that connects your Nuxt.js frontend to an external search API. The search functionality is built using Vue 3 Composition API and follows the existing patterns in your codebase.

## Components

### 1. InputBox Component (`components/Home/InputBox.vue`)

The main search input component with the following features:
- Real-time search query input
- Loading state with animated spinner
- Enter key and button click search triggers
- Automatic navigation to results page
- Event emission for parent component handling

**Props**: None
**Events**:
- `searchStarted(query: string)` - Emitted when search begins
- `searchCompleted(results: SearchResult[])` - Emitted when search succeeds
- `searchError(error: string)` - Emitted when search fails

### 2. Home Component (`components/Home/Index.vue`)

The home page component that handles search events and displays status messages:
- Loading indicators
- Error message display
- Search status management

## API Endpoint

### `/api/core/search/text` (POST)

A Nuxt server API endpoint that acts as a proxy to your external search API.

**Request Schema**:
```typescript
{
  prompt: string;     // Required search query
  limit?: number;     // Optional limit (default: 5, max: 100)
}
```

**Response Schema**:
```typescript
Array<{
  id: string;
  score: number;
  payload: Record<string, any>;
}>
```

## Configuration

### Environment Variables

Add the following to your `.env` file:

```bash
NUXT_SEARCH_API_URL=https://your-search-api-domain.com
```

This URL should point to your external search API that has the `/api/search-by/text` endpoint.

### Runtime Configuration

The search API URL is configured in `nuxt.config.ts`:

```typescript
runtimeConfig: {
  searchApiUrl: process.env.NUXT_SEARCH_API_URL,
  // ... other config
}
```

## Usage Flow

1. User types a search query in the InputBox component
2. User presses Enter or clicks the search button
3. InputBox emits `searchStarted` event to parent
4. InputBox makes API call to `/api/core/search/text`
5. Server endpoint proxies request to external search API
6. On success: results are received and user is navigated to results page
7. On error: error message is displayed to user

## Error Handling

The implementation includes comprehensive error handling:
- Input validation using Zod schemas
- Network error handling
- External API error proxying
- User-friendly error messages
- Loading state management

## Search Results Page

The search navigates to `/c/{guid}?q={query}` where:
- `{guid}` is a generated UUID for the search session
- `{query}` is the URL-encoded search query

You'll need to implement the results page at `pages/c/[id].vue` to display the search results and handle the query parameter.

## Next Steps

1. **Set up your environment variable**: Add `NUXT_SEARCH_API_URL` to your `.env` file
2. **Test the search**: Try searching from the home page
3. **Implement results page**: Create `pages/c/[id].vue` to display search results
4. **Add authentication**: If needed, add auth headers to the API proxy

## Dependencies

This implementation uses:
- Zod for schema validation
- Nuxt's `$fetch` for API calls
- Vue 3 Composition API
- TypeScript for type safety

The implementation follows your existing codebase patterns and integrates seamlessly with your current authentication and routing setup.
