# Changelog

All notable changes to the Oriane App project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v0.3.15] - 2025-09-05

### 🔐 Enhanced Security & Infrastructure
- **Docker Configuration**: Added comprehensive `.dockerignore` file for optimized Docker builds
- **Environment Management**: Improved environment variable handling with proper `.env` file exclusions
- **Database Setup**: Enhanced database setup script with better configuration management
- **Build Optimization**: Streamlined Docker build process with reduced image size and faster builds

### 📊 Advanced CSV Export & Data Enrichment
- **Signed Profile URLs**: Implemented signed S3 URLs for profile picture downloads in CSV exports
- **Enhanced Metadata**: Expanded CSV data with comprehensive video metadata and engagement analytics
- **Profile Picture Security**: Added secure, time-limited URLs for profile picture access in exports
- **Data Integrity**: Improved data validation and sanitization for CSV export functionality

### 🔧 Backend Architecture Improvements
- **Search API Enhancement**: Updated all search endpoints (text, image, video) with enriched metadata support
- **Database Integration**: Enhanced database client with improved connection management and error handling
- **Authentication Middleware**: Strengthened authentication middleware with better session management
- **API Key Management**: Improved API key handling with enhanced security and validation

### 🚀 Performance & Reliability
- **Connection Pooling**: Optimized database connection pooling for better performance under load
- **Error Handling**: Enhanced error handling across all API endpoints with better user feedback
- **Response Optimization**: Improved API response structure for faster data processing
- **Memory Management**: Better memory usage patterns in database operations

### 🛠️ Development Experience
- **Configuration Updates**: Enhanced environment configuration with better defaults and validation
- **Type Safety**: Improved TypeScript definitions for better development experience
- **Code Organization**: Better separation of concerns in database and API layers
- **Documentation**: Updated configuration documentation and setup guides

## [v0.3.13] - 2025-01-14

### 📊 Enhanced CSV Export Data
- **Comprehensive Video Metadata**: Enriched CSV exports with extensive video metadata including engagement metrics, account information, and audio details
- **Social Media Analytics**: Added engagement rates (per views and followers), view counts, likes, comments, shares, and saves data
- **Account Information**: Complete account profiles with username, display name, verification status, follower counts, bio, and profile pictures
- **Audio Metadata**: Detailed audio information including audio ID, title, and URL for enhanced content analysis
- **Platform-Specific Data**: Enhanced platform detection and metadata extraction for Instagram, TikTok, YouTube, and LinkedIn videos

### 🔧 API & Backend Improvements
- **Search Endpoint Enhancement**: Updated all search endpoints (text, image, video) to return enriched metadata for comprehensive CSV exports
- **Database Integration**: Enhanced database queries to fetch complete video metadata from admin database
- **Type System Updates**: Updated TypeScript interfaces to support new enriched data fields
- **Response Optimization**: Improved API response structure for better data consistency across all search types

### 📈 Data Export Features
- **25+ CSV Columns**: Expanded CSV export from basic video info to comprehensive dataset with 25+ data points
- **Engagement Metrics**: Added calculated engagement rates and interaction statistics for content analysis
- **Account Analytics**: Complete creator profile data for influencer and brand analysis
- **Content Insights**: Enhanced video descriptions, captions, and location data for content research

### 🎯 Business Intelligence
- **Marketing Analytics**: Rich dataset for social media marketing campaign analysis and competitor research
- **Content Strategy**: Comprehensive video performance metrics for content strategy optimization
- **Influencer Research**: Complete creator profiles with follower counts and engagement data for partnership decisions
- **Platform Comparison**: Cross-platform video performance analysis with standardized metrics

## [v0.3.12] - 2025-01-14

### 🎯 Progressive Search & Quality Filtering
- **Smart Threshold Filtering**: Implemented THRESHOLD_SCORE (0.3) across all search endpoints to ensure high-quality results
- **Progressive Fetching**: Dynamic search limits progression (200 → 400 → 600 → 800 → 1000) until quality results found
- **Early Termination**: Efficient search stopping when frames above threshold are discovered, reducing API calls
- **Consistent Search Behavior**: Unified search logic across text, image, and video endpoints for predictable performance

### ♾️ Infinite Scroll Pagination
- **Seamless Loading**: Infinite scroll implementation in SearchResults component showing 12 videos initially
- **Lazy Loading**: Automatic loading of 12 more videos when scrolling near bottom (100px trigger zone)
- **Intersection Observer**: Efficient scroll detection using modern browser APIs instead of scroll events
- **Loading States**: Smooth loading indicators and state management for seamless user experience
- **Queue Integration**: Smart integration with existing video loading queue system for new paginated content

### 🚀 Search Performance Optimizations
- **Quality-First Results**: All search endpoints now prioritize high-scoring results over quantity
- **Reduced API Calls**: Progressive search reduces unnecessary API requests when quality results are found early
- **Unified Search Limits**: Standardized search limits (200 base, 1000 max) across all search types
- **Efficient Pagination**: Client-side pagination with optimized loading patterns for better performance

### 🔧 Technical Improvements
- **Code Consistency**: Aligned search endpoint implementations with shared constants and logic patterns
- **Memory Management**: Proper cleanup of intersection observers and pagination states
- **Loading Animation**: Enhanced loading indicators with spinner animations and progress feedback
- **State Management**: Robust pagination state handling with reset functionality for new searches

## [v0.3.11] - 2025-01-14

### 🔊 Audio Control System
- **Click-to-Toggle Mute**: Implemented click anywhere on video to toggle mute/unmute functionality
- **Visual Audio Indicator**: Added mute/unmute icon that appears when hovering over playing videos
- **Smart Audio State**: Videos start muted by default, with persistent mute preferences per video
- **Seamless Integration**: Audio controls work perfectly with frame selection and video seeking

### 🎵 Enhanced Video Experience
- **Audio-Visual Sync**: Real-time synchronization between mute indicator UI and video element
- **Hover Feedback**: Dynamic speaker icons (🔇 muted / 🔊 unmuted) with smooth transitions  
- **State Persistence**: Mute preferences preserved when jumping to different frame timestamps
- **User-Friendly Controls**: Intuitive click-to-control audio without interfering with other interactions

## [v0.3.10] - 2025-01-14

### 🎯 Interactive Frames Popover System
- **Horizontal Scrolling**: Fixed horizontal scroll functionality with thin black custom scrollbar
- **Conditional Padding**: Smart bottom padding that only appears when horizontal scrollbar is present
- **Single Popover Management**: Only one frames popover can be open at once across all video cards
- **Smooth Hover Transitions**: Enhanced timing between VideoCard and FramesPopover for seamless interaction

### 💀 Skeleton Loading System
- **Frame Image Skeletons**: Added skeleton loaders with same dimensions as final images (66px × 37px)
- **Smooth Transitions**: Images fade in when loaded while skeletons fade out
- **Individual Loading States**: Each frame tracks its own loading state independently
- **Theme Support**: Skeleton colors adapt to light/dark mode themes

### 🎨 Visual Enhancements
- **Bottom Gradient Shadow**: Added elegant black-to-transparent gradient overlay on video cards for improved text visibility
- **Custom Scrollbar Styling**: Thin (4px), black scrollbar with hover effects and complete vertical scrollbar hiding
- **Glassmorphism Effect**: Semi-transparent backdrop-blur popover backgrounds for modern aesthetic
- **Responsive Container**: Smart container sizing (160px width) ensuring proper overflow behavior

### 🔧 Component Improvements
- **VideoCard Enhancement**: Added CSS pseudo-element gradient overlay with proper z-indexing and timeout management
- **Popover Architecture**: Complete FramesPopover refactor with useFramesPopover composable for state management  
- **Interaction Flow**: Enhanced mouse enter/leave logic with coordinated timing for perfect hover experience
- **Frame Selection**: Clicking frames correctly seeks video to timestamp with proper hover state management

## [v0.3.9] - 2025-01-14

### 🎯 Interactive Frame Navigation
- **Frame Selection**: Click any frame to jump video to `frame_second - 1` and continue playing
- **Smart Seeking**: Video automatically starts from `best_frame_second - 1` on first hover
- **Frames Popover**: New interactive frames popover component for seamless video navigation
- **Video Player Enhancement**: Advanced seeking functionality with smooth timestamp transitions

### ⚡ Priority Loading System
- **Smart Queue Management**: Hovered unloaded videos jump to front of loading queue
- **Sequential Preservation**: Priority videos load immediately while maintaining sequential order
- **Hover Optimization**: Instant video loading prioritization for improved user experience
- **Loading Intelligence**: Queue reordering system for optimal video loading performance

### 🎨 UI/UX Enhancements
- **Video Cards**: Improved video card components with enhanced interaction patterns
- **Search Interface**: Better search UI components with refined header and skeleton loading
- **Layout Components**: Updated background grids and header design improvements
- **Component Cleanup**: Removed unused frame and play button components for cleaner architecture

### 🌐 Internationalization Updates
- **Multi-language Support**: Updated translations for English, Spanish, and French locales
- **Localized Content**: Enhanced multilingual support across video interaction features

### 🔍 Search API Improvements
- **Image Search**: Enhanced image search API endpoint functionality
- **Video Search**: Improved video search API with better performance and results
- **Backend Optimization**: Server-side search enhancements for faster response times

### ⚙️ Technical Improvements
- **Configuration Updates**: Updated environment configuration and dependency management
- **Code Organization**: Better component architecture with cleaner separation of concerns
- **Performance**: Optimized video loading and seeking operations for smoother playback
- **Memory Management**: Enhanced component lifecycle management and cleanup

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

### ✨ New Features
- **Account Shortcuts**: Quick access shortcuts for improved user navigation and productivity
- **Export Functionality**: Complete search results download system with CSV & JSON format support
- **Video Downloads**: Integrated download video button with platform-specific handling
- **Platform Integration**: Enhanced platform button with multi-platform video support
- **API Endpoints**: New video download endpoints with robust error handling

### 🔧 Technical Improvements  
- **Component Architecture**: Enhanced Chat components with modular download capabilities
- **Toast System**: Improved notification system with better user feedback mechanisms
- **Download Logic**: Robust file export functionality with progress tracking
- **Error Handling**: Comprehensive error states for download operations

### 🌍 Internationalization
- **Multi-language Support**: Extended i18n coverage for new download features
- **Localized Messages**: Toast notifications and UI elements in multiple languages
- **User Experience**: Consistent messaging across all supported locales

### 📝 Documentation
- **Changelog**: Comprehensive documentation updates and version tracking
- **API Documentation**: Updated endpoint documentation for new features

## [v0.3.5] - 2025-08-25

### ✨ New Features
- **Video Download UI**: Intuitive download video button with progress indicators
- **Platform Detection**: Smart platform button with automatic video source recognition
- **Download Management**: Streamlined download workflow with user-friendly controls

### 🔧 Development Improvements
- **Search Endpoints**: Updated and optimized search API endpoints for better performance
- **Backend Architecture**: Enhanced server-side logic for video processing
- **API Optimization**: Improved response times and error handling for search operations

### 🎨 User Experience
- **Interactive Elements**: Enhanced button designs with hover states and animations
- **Feedback Systems**: Real-time download progress and completion notifications
- **Accessibility**: Improved keyboard navigation and screen reader support

## [v0.3.4] - 2024-08-18

### 🐛 Critical Bug Fixes
- **S3 Path Resolution**: Fixed qdrant frames S3 path configuration for proper video frame loading
- **Storage Integration**: Resolved AWS S3 bucket path issues affecting frame retrieval
- **Video Processing**: Restored proper frame extraction and storage functionality

### 🔧 Infrastructure Improvements
- **Cloud Storage**: Enhanced S3 integration with better error handling and retry logic
- **Path Management**: Improved file path resolution for cross-environment compatibility
- **Performance**: Optimized frame loading times with corrected storage paths

## [v0.3.3] - 2024-07-03

### 🐛 UI/UX Bug Fixes
- **InputBox Interface**: Comprehensive InputBox UI overhaul with improved styling and responsiveness
- **Upload Experience**: Enhanced uploading UX with better progress indicators and error states
- **Form Validation**: Improved input validation feedback and user guidance
- **Responsive Design**: Fixed layout issues across different screen sizes

### ✨ New Features
- **Login Tracking**: Added comprehensive login timestamp system for user session management
- **Session Analytics**: Enhanced user activity tracking with detailed login history
- **Security Logging**: Improved authentication audit trail for security monitoring

### 📚 Documentation & API
- **Scalar Integration**: Added comprehensive Scalar API documentation system
- **Interactive Docs**: Enhanced API exploration with live examples and testing capabilities
- **Developer Experience**: Improved documentation accessibility and navigation

### 🎨 Interface Improvements
- **Visual Polish**: Refined UI components with modern design principles
- **Animation Enhancements**: Smooth transitions and micro-interactions
- **Accessibility**: Better keyboard navigation and screen reader compatibility

## [v0.3.0] - 2025-06-28

### 🚀 Major Features
- **Scalar API Integration**: Complete API documentation system with interactive testing capabilities
- **Keyboard Shortcuts**: Comprehensive main layout shortcuts for power user productivity
- **Quick Navigation**: Sidebar menu ctrl+space shortcut for rapid interface navigation
- **Developer Tools**: Enhanced API exploration with live documentation and examples

### ⌨️ Productivity Enhancements
- **Hotkey System**: Intuitive keyboard shortcuts throughout the application
- **Workflow Optimization**: Streamlined user interactions with shortcut combinations
- **Accessibility**: Keyboard-first navigation for improved accessibility compliance
- **User Experience**: Reduced mouse dependency with comprehensive keyboard controls

### 🐛 Critical Bug Fixes
- **Video Search Results**: Fixed video search functionality with improved result accuracy
- **Search Performance**: Enhanced search result rendering and data handling
- **Result Display**: Corrected video metadata display and thumbnail loading

### 📚 Documentation Revolution
- **Interactive API Docs**: Live API testing directly from documentation
- **Developer Experience**: Enhanced onboarding with comprehensive API guides
- **Schema Validation**: Real-time API response validation and examples

## [v0.2.8] - 2025-06-17

### 🐛 Critical Backend Fixes
- **File Upload Compatibility**: Resolved Blob multipart form FastAPI blob incompatibility with File data handling
- **Data Processing**: Fixed file upload pipeline to properly handle different file formats and sizes
- **API Consistency**: Ensured seamless data flow between frontend file uploads and backend processing

### 🔧 Technical Improvements
- **Form Data Handling**: Enhanced multipart form processing with better error handling
- **File Validation**: Improved file type and size validation before upload
- **Upload Reliability**: Increased upload success rates with robust error recovery
- **Performance**: Optimized file processing pipeline for faster uploads

## [v0.2.6] - 2025-06-16

### ✨ Major Features
- **File Compression System**: Advanced file compressor with multiple compression algorithms for optimal storage
- **Large File Support**: Nitro content configuration enabling seamless uploading of large files up to enterprise limits
- **Storage Optimization**: Intelligent file size reduction while maintaining quality standards

### 🚀 Infrastructure Upgrades
- **Server Architecture**: Comprehensive server upgrade with enhanced performance and scalability
- **Backend Modernization**: Updated core server components for improved reliability
- **Resource Management**: Optimized memory and CPU usage for better concurrent handling
- **Deployment Pipeline**: Streamlined server deployment with zero-downtime updates

### 🐛 API Bug Fixes
- **SearchApi Utility**: Fixed searchApi util with improved error handling and response processing
- **Request Optimization**: Enhanced API call efficiency and reduced response times
- **Error Recovery**: Better fallback mechanisms for failed search requests

### 🔧 Technical Enhancements
- **Configuration Management**: Enhanced environment configuration for different deployment stages
- **File Processing**: Improved upload pipeline with progress tracking and validation
- **Performance Monitoring**: Better server performance metrics and logging

## [v0.2.5] - 2025-06-15

### 🎬 Video Management System
- **Add-Video Functionality**: Comprehensive video upload and management system with metadata extraction
- **Video Processing**: Advanced video handling with thumbnail generation and format optimization
- **Content Organization**: Intelligent video categorization and tagging system

### 🖼️ Image Search Revolution
- **Visual Search Engine**: Powerful image search functionality with AI-powered similarity matching
- **Image Recognition**: Advanced computer vision integration for content-based image retrieval
- **Search Accuracy**: High-precision image matching with relevance scoring

### 📤 Upload Infrastructure
- **Upload Button System**: Intuitive upload interface with drag-and-drop support and progress tracking
- **Multi-format Support**: Enhanced file format compatibility for various media types
- **Batch Processing**: Efficient handling of multiple file uploads with queue management

### 🔌 Content API Endpoints
- **Add-Content Endpoint**: RESTful API endpoints for seamless content management and integration
- **CRUD Operations**: Complete create, read, update, delete functionality for content management
- **API Security**: Robust authentication and authorization for content operations
- **Data Validation**: Comprehensive input validation and sanitization for secure content handling

## [v0.1.9] - 2025-06-10

### 🎬 Search Experience Revolution
- **Video Search Skeleton**: Advanced loading skeleton system with smooth animations for video search states  
- **Loading Transitions**: Elegant video loading transitions with progressive image loading and fade effects
- **SearchResults UX**: Complete SearchResults user experience overhaul with intuitive navigation and filtering
- **Chat Component Refactor**: Modular Chat component architecture for better maintainability and performance

### 💬 Text Search & Chat Integration
- **Text Search Chat**: Interactive chat-based text search interface with real-time query suggestions
- **Search Results Display**: Enhanced result presentation with relevance scoring and snippet highlights  
- **Search Text Endpoint**: Robust backend API endpoint for text search with full-text indexing support
- **Query Processing**: Advanced query parsing with natural language understanding capabilities

### 🐛 Critical Bug Fixes
- **Text Search Aggregation**: Fixed text-search aggregation logic for accurate result compilation and ranking
- **S3 Frame Loading**: Implemented dedicated credentials for oriane-frames S3 bucket to restore frame loading functionality
- **Video Card Interactions**: Fixed video card hovering info display with proper event handling and positioning
- **Search Result Accuracy**: Corrected video-search results filtering and sorting for improved relevance

### 🚀 Performance Enhancements
- **Video Grid Loading**: Optimized video-grid loading with lazy loading and virtual scrolling for large datasets
- **Home Search Input**: Upgraded home input search with debounced queries and auto-complete functionality
- **Caching Strategy**: Implemented intelligent caching for frequently accessed search results
- **Response Times**: Reduced API response times through query optimization and database indexing

## [v0.1.8] - 2025-06-07

### 🎥 Video Search Foundation
- **Search Skeleton Framework**: Initial implementation of video search skeleton with placeholder content and loading states
- **Loading Transition System**: Fundamental video loading transition mechanics with fade-in animations
- **Component Architecture**: Base Chat component structure with modular design principles
- **Search Interface**: Core text search chat interface with basic query processing

### 🔍 Search Infrastructure  
- **Text Search Backend**: Initial text search endpoint implementation with basic indexing
- **Results Processing**: Foundation for search results handling and display logic
- **Query Management**: Basic query parsing and response formatting
- **API Integration**: Core API structure for search functionality

### 🐛 Initial Bug Fixes
- **Search Aggregation**: Early fixes for text-search aggregation and result compilation
- **AWS Integration**: Initial S3 bucket credential setup for frame loading capabilities  
- **UI Interactions**: Basic video card hover functionality and event handling

### 🔧 Core Improvements
- **Grid System**: Foundation for video-grid loading with basic optimization
- **Input Enhancement**: Initial home input search improvements and validation
- **Performance Base**: Core performance optimizations for search operations

## [v0.1.4] - 2025-05-28

### 🌱 Search Feature Genesis
- **Video Search Prototype**: First implementation of video search skeleton with basic UI components
- **Loading State Management**: Initial video loading transition system with placeholder animations
- **Component Foundation**: Early Chat component structure and basic search results framework
- **Text Search Integration**: Pioneering text search chat interface with fundamental query handling

### 🏗️ Core Architecture
- **Search Text Endpoint**: Initial backend endpoint for text search with basic database queries
- **Results System**: Foundation for search results processing and display architecture
- **Component Modularity**: Early refactoring of Chat components for better separation of concerns
- **UI Framework**: Basic SearchResults UX patterns and interaction models

### 🔧 Early Optimizations
- **Text Search Logic**: Initial text-search aggregation implementation with basic ranking algorithms
- **AWS S3 Setup**: First implementation of S3 bucket integration for frame storage and retrieval
- **Interactive Elements**: Basic video card hover functionality with tooltip information
- **Performance Foundation**: Early video-grid loading optimizations and input search enhancements

### 🎯 Milestone Achievements
- **Search Capability**: First working search functionality across video and text content
- **User Interface**: Basic but functional search interface with results display
- **Backend Integration**: Core API endpoints for search operations and data retrieval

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

- **v0.3.15**: 🔐 **Security & Infrastructure** - Enhanced Docker configuration, signed S3 URLs for CSV exports, improved database architecture, and comprehensive security improvements
- **v0.3.13**: 📊 **Enhanced CSV Export Data** - Comprehensive video metadata, social media analytics, account information, and audio details for enriched data exports
- **v0.3.12**: 🎯 **Progressive Search & Infinite Scroll** - Smart threshold filtering, progressive fetching, infinite scroll pagination, and quality-first search results
- **v0.3.11**: 🔊 **Audio Control System** - Click-to-toggle mute functionality, visual audio indicators, and enhanced video experience with audio-visual sync
- **v0.3.10**: 🎯 **Interactive Frames Popover** - Horizontal scrolling frames, skeleton loading system, and enhanced visual design with glassmorphism effects
- **v0.3.9**: 🎯 **Interactive Video Navigation** - Frame selection with smart seeking, priority loading system for hovered videos, enhanced video player functionality, and comprehensive UI improvements
- **v0.3.8**: 🚀 **Major Refactoring Release** - Complete Chat Index architecture overhaul with 64% size reduction, new composables, enhanced error handling, and performance optimizations
- **v0.3.7**: 📥 **Download & Export Features** - Search results export (CSV/JSON), video download system, and enhanced toast notifications  
- **v0.3.5**: 🎬 **Video Platform Enhancement** - Smart platform detection, download UI improvements, and optimized search endpoints
- **v0.3.4**: 🔧 **Infrastructure Stability** - Critical S3 path fixes, storage integration improvements, and performance optimizations
- **v0.3.3**: 🎨 **UI/UX Revolution** - Complete InputBox overhaul, upload experience improvements, and comprehensive Scalar API documentation
- **v0.3.0**: ⌨️ **Productivity & Documentation** - Keyboard shortcuts system, interactive API docs, and enhanced developer experience
- **v0.2.8**: 🐛 **Backend Compatibility** - File upload pipeline fixes and multipart form processing improvements
- **v0.2.6**: 💾 **Storage & Performance** - File compression system, large file support, and comprehensive server upgrades
- **v0.2.5**: 🎬 **Content Management** - Video management system, image search engine, and comprehensive upload infrastructure
- **v0.1.9**: 🔍 **Search Experience** - Advanced search skeleton system, text search chat integration, and performance enhancements
- **v0.1.8**: 🏗️ **Search Foundation** - Core search infrastructure, basic loading systems, and component architecture
- **v0.1.4**: 🌱 **Search Genesis** - First search functionality implementation and foundational UI components
- **Initial Development**: 🏁 **Application Foundation** - Complete authentication system, UI framework, and core infrastructure

## Contributing

When contributing to this project, please follow the conventional commit format and update this changelog accordingly.
