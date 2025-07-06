# Test Suite Documentation

This directory contains comprehensive unit tests for the Oriane App server-side API endpoints using Vitest with Nitro runtime mocks.

## Test Structure

```
test/
├── server/
│   ├── api.test.ts              # Main API endpoint tests
│   ├── utils/
│   │   ├── multipart.test.ts    # Multipart parsing utility tests
│   │   └── searchApi.test.ts    # Search API utility tests
│   └── deep-vision.test.ts      # Deep-vision endpoint tests (placeholder)
├── setup.ts                     # Global test setup and mocks
└── README.md                    # This file
```

## Test Coverage

### API Endpoints Tested

#### Content Add Endpoint (`/api/core/content/add`)
- **Happy Paths:**
  - Single image file processing
  - Single video file processing
  - Multiple image files (batch processing)
  - Mixed image and video file processing
  
- **Validation Errors:**
  - Non-POST requests rejection
  - Invalid content-type rejection
  - Missing authentication
  - No valid files
  - Unsupported file types

- **External API Failures:**
  - Search API failures handling
  - Partial failures in mixed uploads

#### Content Get Endpoint (`/api/core/content/:id`)
- **Happy Paths:**
  - Successful content retrieval by ID
  
- **Validation Errors:**
  - Missing content ID
  - Missing authentication
  
- **External API Failures:**
  - Content not found (404)
  - Unauthorized access (401)
  - General API errors (500)
  - Unknown errors

### Utility Functions Tested

#### Multipart Parser (`server/utils/multipart.ts`)
- Image file parsing
- Video file parsing
- Mixed file type parsing
- Case-insensitive MIME type handling
- Edge cases (empty data, missing fields)
- All supported file types validation

#### Search API Client (`server/utils/searchApi.ts`)
- HTTP method support (GET, POST, PUT, DELETE, PATCH)
- Request headers and body handling
- Configuration validation
- Error handling and API error translation
- URL construction
- FormData support

### Deep Vision Endpoint
- Placeholder tests for future implementation
- Test structure prepared for when endpoint is developed

## Running Tests

```bash
# Run all tests
npm run test

# Run tests once (CI mode)
npm run test:run

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test -- --coverage
```

## Test Configuration

The test suite uses Vitest with the following configuration:

- **Environment:** Node.js
- **Globals:** Enabled for describe, it, expect, etc.
- **Setup Files:** `test/setup.ts` for global mocks
- **Coverage:** V8 provider with text, JSON, and HTML reports

## Global Mocks

The test setup includes comprehensive mocks for:

- **Nitro Runtime:** `defineEventHandler`, `createError`, `useRuntimeConfig`
- **HTTP Utilities:** `$fetch`, `FormData`, `Blob`
- **Console:** Silenced for cleaner test output
- **Utilities:** `cleanUrl`, `handleApiError`

## Mock Data

Tests use realistic mock data including:

- File objects with proper Buffer data
- API responses matching expected schemas
- Authentication contexts
- Error scenarios

## Best Practices

1. **Isolation:** Each test is isolated with `beforeEach` cleanup
2. **Mocking:** External dependencies are properly mocked
3. **Coverage:** Tests cover happy paths, validation errors, and external failures
4. **Documentation:** Tests are well-documented with descriptive names
5. **Reusability:** Helper functions for creating mock events and data

## Adding New Tests

When adding new tests:

1. Follow the existing test structure with describe blocks for:
   - Happy Path
   - Validation Errors
   - External API Failures

2. Use the helper functions in `test/setup.ts` for common mocks

3. Create realistic mock data that matches your API schemas

4. Test all error conditions and edge cases

5. Update this documentation with any new test files or patterns

## Dependencies

The test suite requires these dev dependencies:

- `vitest`: Test framework
- `@vitest/coverage-v8`: Coverage reporting
- `@vitest/ui`: Test UI interface
- `@types/node`: TypeScript support for Node.js

## CI/CD Integration

Tests are designed to run in CI environments:

- Use `npm run test:run` for CI pipelines
- Coverage reports are generated in multiple formats
- All tests are deterministic and don't depend on external services
