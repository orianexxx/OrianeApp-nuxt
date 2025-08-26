# Changelog

All notable changes to the Oriane App project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v0.3.8] - 2025-01-14

### ♻️ Major Refactoring
- **Chat Index Component**: Complete architecture overhaul with 64% template size reduction
- **Search Logic**: Centralized search management with smart deduplication and debouncing
- **Error Handling**: User-friendly toast notifications replacing console errors
- **Performance**: Request cancellation, memory leak prevention, and optimized watchers

### ✨ New Features
- **Loading Messages**: Internationalized loading states with cycling messages
- **Search Header**: Reusable component with accessibility support
- **Shimmer Effects**: Text-only shimmer animations for loading states
- **Request Management**: AbortController support for clean request lifecycle
- **Platform Support**: Added TikTok and LinkedIn video platform detection
- **Enhanced Search Limits**: Increased default results from 50 to 250, max from 100 to 1,000

### 🔧 Technical Improvements
- **TypeScript**: Comprehensive type definitions for search components
- **Composables**: `useSearchManager` and `useLoadingMessages` for code reuse
- **Error Categories**: Smart error categorization (network, rate limit, component)
- **Retry Logic**: Exponential backoff with 3-attempt retry mechanism
- **Accessibility**: Full ARIA support and semantic HTML structure
- **Component Cleanup**: Removed unused VideoOverlay component
- **Simplified UI**: Streamlined SearchSkeleton with better loading states

### 🌍 Internationalization
- **Search Errors**: Complete error message translations (EN/ES/FR)
- **Loading States**: Multilingual loading message variations
- **Toast Notifications**: Localized user feedback system

### 🎨 UI/UX Enhancements
- **Component Architecture**: Extracted reusable SearchHeader component
- **Template Structure**: Clean, semantic HTML with proper sections
- **Loading States**: Dynamic search progress indicators with centered design
- **Error Feedback**: Actionable error messages with retry guidance
- **Video Components**: Enhanced VideoPlayer, VideoCard, and BtnPlatform components
- **Input Refinements**: Improved Home InputBox component experience

### 🚀 Performance Optimizations
- **Search Deduplication**: Prevent duplicate API calls with parameter comparison
- **Request Debouncing**: 150ms debounce for rapid prop changes
- **Memory Management**: Comprehensive cleanup on component unmount
- **Watcher Optimization**: Smart watchers preventing unnecessary re-renders
- **API Performance**: Higher search result limits for comprehensive results

## [v0.3.7] - 2025-08-26

### Features
- Add account shortcuts for improved user experience
- Add search results download functionality (CSV & JSON formats)
- Add download video button and platform button
- Add video download endpoint and functionality

### Improvements
- Enhance Chat components with download capabilities
- Improve toast notifications system
- Update internationalization for new features

### Documentation
- Update CHANGELOG documentation

## [v0.3.5] - 2025-08-25

### Features
- Add download video button and platform button

### Development
- Update search endpoints

## [0.3.4] - 2024-08-18

### Bug Fixes
- Fix qdrant frames s3 path

## [0.3.3] - 2024-07-03

### Bug Fixes
- Fix InputBox UI
- Fix uploading UX

### Features
- Add logins timestamp

### Documentation
- Add Scalar API/docs

## [v0.3.0] - 2025-06-28

### Features
- Add Scalar API/docs
- Add main layout shortcuts
- Add sidebar menu ctrl+space shortcut

### Bug Fixes
- Fix video-search results

## [v0.2.8] - 2025-06-17

### Bug Fixes
- Fix Blob multipart form FastAPI blob incompatibility to File data

## [v0.2.6] - 2025-06-16

### Features
- Add file compressor
- Add nitro content configuration for uploading large files

### Improvements
- Upgrade server

### Bug Fixes
- Fix searchApi util

## [v0.2.5] - 2025-06-15

### Features
- Add add-video functionality
- Add image search
- Add upload button
- Add add-content endpoint

## [0.1.9] - 2025-06-10

### Features
- Add video search skeleton and video loading transition
- Improve SearchResults UX and refactor Chat components
- Add text search chat and results
- Add search text endpoint

### Bug Fixes
- Fix text-search aggregation
- Fix(api): use dedicated credentials for oriane-frames S3 bucket to restore frame loading
- Fix video card hovering info
- Fix video-search results

### Improvements
- Improve video-grid loading
- Upgrade home input search

## [0.1.8] - 2025-06-07

### Features
- Add video search skeleton and video loading transition
- Improve SearchResults UX and refactor Chat components
- Add text search chat and results
- Add search text endpoint

### Bug Fixes
- Fix text-search aggregation
- Fix(api): use dedicated credentials for oriane-frames S3 bucket to restore frame loading
- Fix video card hovering info

### Improvements
- Improve video-grid loading
- Upgrade home input search

## [0.1.4] - 2025-05-28

### Features
- Add video search skeleton and video loading transition
- Improve SearchResults UX and refactor Chat components
- Add text search chat and results
- Add search text endpoint

### Bug Fixes
- Fix text-search aggregation
- Fix(api): use dedicated credentials for oriane-frames S3 bucket to restore frame loading
- Fix video card hovering info

### Improvements
- Improve video-grid loading
- Upgrade home input search

## [Initial Development] - 2025-05-26

### Features
- **Authentication System**
  - Add login/signup functionality
  - Add confirm-email feature
  - Add auth middleware
  - Add forgot password & reset password
  - Add refresh token functionality
  - Add refresh session handling

- **UI/UX Components**
  - Create sidebar component with reusable sidebar link component
  - Add navbar and layout system
  - Create home template component with input text area
  - Add BgVideoGrid component
  - Create credits component
  - Add layout transitions
  - Create InputBox component with Figma styles
  - Add theme system with nobel/onyx colors
  - Add NuxtImg integration
  - Add some cool animations

- **API & Backend**
  - Add API docs
  - Add i18n internationalization
  - Add store management
  - Add database service and connection
  - Add API keys functionality
  - Add S3 grid integration
  - Add file upload capabilities
  - Add content management endpoints

- **Search & Content**
  - Add video search functionality
  - Add image search
  - Add text search with chat interface
  - Add content upload and management
  - Add file compression
  - Add large file upload support

- **Development & Infrastructure**
  - Initialize Nuxt 3 project
  - Add Dockerfile and error page
  - Add push_image.sh script
  - Add database architecture
  - Add middleware system
  - Add testing setup with Vitest
  - Add ESLint configuration
  - Add CI/CD workflows

### Bug Fixes
- Fix default locale
- Fix layout transition issues
- Fix merge conflicts
- Fix theme errors on sidebar, home component and account component
- Fix BtnBlack component
- Fix delete key modal
- Fix refresh token and session issues
- Fix uploading UX
- Fix InputBox UI

### Improvements
- Extract app config from nuxt.config
- Upgrade logout functionality
- Upgrade video-grid with fast loader
- Upgrade BtnGrid component
- Upgrade Account layout
- Upgrade BgVideoGrid & BgSkeletonGrid
- Upgrade API authentication endpoints
- Improve SearchResults UX
- Refactor Chat components
- Add useToasts functionality
- Add phoneWidth and phoneHeight to BtnGrid
- Clean UI store
- Update SQL tables
- Update client endpoints

### Documentation
- Add comprehensive API documentation
- Add i18n translations (es.json & fr.json)
- Add API key status internationalization
- Add Scalar API documentation

### Security
- Add dedicated credentials for oriane-frames S3 bucket
- Implement proper authentication flows
- Add API key management system

---

## Version History Summary

- **0.3.4**: Latest version with qdrant frames S3 path fix
- **0.3.3**: InputBox UI and uploading UX improvements
- **v0.3.0**: Major release with Scalar API docs and keyboard shortcuts
- **v0.2.8**: File upload compatibility fixes
- **v0.2.6**: File compression and large file upload support
- **v0.2.5**: Content management features (video, image, upload)
- **0.1.9**: Text search and video search improvements
- **0.1.8**: Search functionality enhancements
- **0.1.4**: Initial search features
- **Initial Development**: Complete application foundation

## Contributing

When contributing to this project, please follow the conventional commit format and update this changelog accordingly.
