# Oriane App – Comprehensive Explanation

Welcome to the comprehensive documentation for the Oriane App, a cutting-edge video search and AI-powered analysis platform built with Nuxt 3 and powered by Bun.

## 📋 Table of Contents

1. [Overview & Tech Stack](#1-overview--tech-stack)
2. [Architecture Diagram & Narrative](#2-architecture-diagram--narrative)
3. [File Structure Table](#3-file-structure-table)
4. [Client-side Flow](#4-client-side-flow)
5. [Server-side APIs](#5-server-side-apis)
6. [Data/Storage Layer](#6-datastorage-layer)
7. [Security Model](#7-security-model)
8. [DevOps & Deployment](#8-devops--deployment)
9. [Environment/Config Cheatsheet](#9-environmentconfig-cheatsheet)
10. [Future Work / Extension Points](#10-future-work--extension-points)

---

## 1. Overview & Tech Stack

### 🎯 Purpose
The Oriane App is a sophisticated video search and analysis platform that enables users to search through video content using AI-powered text queries and visual analysis. The application provides frame-level search capabilities, video management, and a credit-based usage system for organizations.

### 🛠️ Core Technologies

#### Frontend Stack
- **Nuxt 3** - Full-stack Vue.js framework with SSR/SPA capabilities
- **Vue 3** - Progressive JavaScript framework with Composition API
- **TypeScript** - Type-safe development
- **Nuxt UI Pro** - Premium UI component library
- **Pinia** - State management with persistence
- **i18n** - Multi-language support (English, French, Spanish)
- **Tailwind CSS** - Utility-first CSS framework

#### Backend Stack
- **Nuxt Server** - Server-side API with file-based routing
- **Bun** - JavaScript runtime and package manager
- **PostgreSQL** - Primary database with encryption support
- **Zod** - Schema validation library
- **H3** - Web framework (Nuxt's underlying server)

#### Cloud Services
- **AWS Cognito** - Authentication and user management
- **AWS S3** - Video and frame storage (dual-bucket setup)
- **External Search API** - AI-powered semantic search service

#### DevOps & Infrastructure
- **Docker** - Containerization with multi-stage builds
- **GitHub Actions** - CI/CD pipelines
- **Semantic Release** - Automated versioning and releases

### 🏗️ Architecture Pattern
The application follows a **clean architecture** approach with clear separation of concerns:
- **Presentation Layer**: Vue components and pages
- **Application Layer**: Nuxt server API endpoints
- **Domain Layer**: Business logic and validation schemas
- **Infrastructure Layer**: Database, AWS services, and external APIs

---

## 2. Architecture Diagram & Narrative

```mermaid
graph TB
    %% Client Layer
    subgraph "Client Layer (Browser)"
        UI[Vue.js UI Components]
        Store[Pinia State Store]
        Router[Vue Router]
        I18n[Internationalization]
    end

    %% Application Layer
    subgraph "Application Layer (Nuxt 3)"
        Pages[Pages Layer]
        Components[Components Layer]
        Composables[Composables Layer]
        Plugins[Plugins Layer]
        Middleware[Client Middleware]
    end

    %% Server Layer
    subgraph "Server Layer (Nitro/H3)"
        API[API Routes]
        ServerMW[Server Middleware]
        Utils[Server Utils]
        Schemas[Validation Schemas]
    end

    %% External Services
    subgraph "AWS Services"
        Cognito[AWS Cognito<br/>Authentication]
        S3Videos[S3 Videos Bucket<br/>MP4 Storage]
        S3Frames[S3 Frames Bucket<br/>PNG Storage]
    end

    subgraph "Data Layer"
        PostgresDB[(PostgreSQL<br/>User/Credit Data)]
        SearchAPI[External Search API<br/>AI/ML Service]
    end

    %% Connections
    UI --> Store
    UI --> Router
    UI --> I18n
    Pages --> Components
    Components --> Composables
    Composables --> API
    API --> ServerMW
    ServerMW --> Utils
    API --> Schemas
    API --> Cognito
    API --> S3Videos
    API --> S3Frames
    API --> PostgresDB
    API --> SearchAPI

    %% Styling
    classDef clientLayer fill:#e1f5fe
    classDef appLayer fill:#f3e5f5
    classDef serverLayer fill:#fff3e0
    classDef awsLayer fill:#ffebee
    classDef dataLayer fill:#e8f5e8

    class UI,Store,Router,I18n clientLayer
    class Pages,Components,Composables,Plugins,Middleware appLayer
    class API,ServerMW,Utils,Schemas serverLayer
    class Cognito,S3Videos,S3Frames awsLayer
    class PostgresDB,SearchAPI dataLayer
```

### Architectural Narrative

#### Client-Server Communication Flow
1. **User Interaction**: Users interact with Vue.js components that manage local state through Pinia
2. **API Communication**: Components make HTTP requests to Nuxt server API endpoints
3. **Authentication**: Server middleware validates JWT tokens from AWS Cognito
4. **Data Processing**: API endpoints validate requests using Zod schemas and process business logic
5. **External Integration**: Server communicates with AWS services and external search APIs
6. **Response Handling**: Processed data flows back through the layers to update the UI

#### Key Architectural Decisions
- **SPA Mode**: Application runs in Single Page Application mode (`ssr: false`) for better interactivity
- **File-based Routing**: Both client pages and server API routes use Nuxt's file-based routing
- **Dual S3 Buckets**: Separate buckets for videos and frames with optional different credentials
- **Database Encryption**: Sensitive data encrypted at rest using AES-256-GCM
- **Stateless Authentication**: JWT tokens handled by AWS Cognito with server-side validation

---

## 3. File Structure Table

| Path | Purpose | Key Features |
|------|---------|--------------|
| **Frontend Structure** |
| `/app.vue` | Root application component | UApp wrapper, NuxtLayout integration |
| `/nuxt.config.ts` | Main configuration file | Module setup, runtime config, i18n |
| `/pages/` | File-based routing pages | Auto-generated routes |
| `/components/` | Reusable Vue components | Organized by feature areas |
| `/components/Auth/` | Authentication components | Login, signup, password reset |
| `/components/Chat/` | Video search & display | Search results, video player, frames |
| `/components/Home/` | Landing page components | Search input, main interface |
| `/components/Layout/` | Layout components | Header, footer, navigation |
| `/components/Common/` | Shared UI components | Buttons, inputs, spinners |
| `/composables/` | Vue composition functions | Reusable logic |
| `/plugins/` | Nuxt plugins | Global functionality |
| `/middleware/` | Client-side middleware | Route guards |
| `/assets/` | Static assets | CSS, images |
| `/i18n/` | Internationalization files | Language translations |
| **Backend Structure** |
| `/server/api/` | API endpoint definitions | RESTful routes |
| `/server/api/app/` | Application-specific APIs | Auth, keys, assets |
| `/server/api/core/` | Core business APIs | Search, content, credits |
| `/server/middleware/` | Server middleware | Authentication, CORS |
| `/server/utils/` | Server utility functions | Auth helpers, encryption |
| `/server/database/` | Database layer | Client, connection, schema |
| `/server/database/tables/` | SQL table definitions | Database schema files |
| `/server/database/functions/` | Database functions | Business logic queries |
| **Configuration & Docs** |
| `/docs/` | Documentation | Architecture, deployment guides |
| `/.env.sample` | Environment template | Configuration examples |
| `/Dockerfile` | Container definition | Multi-stage build setup |
| `/package.json` | Dependencies & scripts | Bun-optimized setup |

For detailed API documentation, see [API_ENDPOINTS.md](API_ENDPOINTS.md).

---

## 4. Client-side Flow

### 🎯 User Journey & Component Interaction

#### 1. Application Bootstrap
```mermaid
sequenceDiagram
    participant User
    participant App as app.vue
    participant Layout as NuxtLayout
    participant Page as NuxtPage
    participant Store as Pinia Store

    User->>App: Navigate to application
    App->>Layout: Mount layout system
    Layout->>Page: Render current page
    Page->>Store: Initialize state
    Store-->>Page: Return stored data
    Page-->>User: Display interface
```

#### 2. Authentication Flow
```mermaid
sequenceDiagram
    participant User
    participant LoginComp as Auth/Login.vue
    participant API as /api/app/auth/login
    participant Cognito as AWS Cognito
    participant Store as Auth Store

    User->>LoginComp: Enter credentials
    LoginComp->>API: POST login request
    API->>Cognito: Validate credentials
    Cognito-->>API: Return JWT tokens
    API-->>LoginComp: Set cookies & return user data
    LoginComp->>Store: Update auth state
    Store-->>User: Redirect to dashboard
```

#### 3. Search Flow
```mermaid
sequenceDiagram
    participant User
    participant InputBox as Home/InputBox.vue
    participant SearchAPI as /api/core/search/text
    participant ExtAPI as External Search API
    participant S3 as AWS S3
    participant Results as Chat/SearchResults.vue

    User->>InputBox: Enter search query
    InputBox->>SearchAPI: POST search request
    SearchAPI->>ExtAPI: Forward search query
    ExtAPI-->>SearchAPI: Return search results
    SearchAPI->>S3: Generate signed URLs
    S3-->>SearchAPI: Return signed URLs
    SearchAPI-->>InputBox: Return processed results
    InputBox->>Results: Navigate with results
    Results-->>User: Display videos & frames
```

### 🎨 Component Architecture

#### Atomic Design Pattern
- **Atoms**: `Common/` components (buttons, inputs, spinners)
- **Molecules**: Feature-specific components (video cards, frame grids)
- **Organisms**: Complex components (chat interface, search results)
- **Templates**: Layout components (header, footer, sidebar)
- **Pages**: Full page compositions

#### State Management Strategy
- **Global State**: User authentication, app configuration
- **Local State**: Component-specific data, UI states
- **Persistent State**: User preferences, session data
- **Server State**: API responses, cached data

### 🌐 Internationalization
- **Supported Languages**: English (default), French, Spanish
- **Strategy**: No prefix routing with browser detection
- **Fallback**: Always falls back to English
- **Implementation**: `@nuxtjs/i18n` with JSON translation files

---

## 5. Server-side APIs

### 🔌 API Architecture

The server follows a clean, organized structure with distinct API namespaces:

#### API Namespaces
- **`/api/app/`** - Application-level operations (auth, API keys, assets)
- **`/api/core/`** - Core business logic (search, content, credits)
- **`/api/docs/`** - API documentation and OpenAPI spec

### 🔐 Authentication & Authorization

#### Protected Routes
All API routes under `/api/` are protected except:
- `/api/docs/*` - Public documentation
- `/api/app/auth/*` - Authentication endpoints

#### Authentication Flow
```typescript
// Server middleware validates JWT tokens
const verifier = CognitoJwtVerifier.create({
  userPoolId: config.cognito.userPoolId,
  tokenUse: 'access',
  clientId: config.cognito.clientId,
});

// User context is attached to all requests
event.context.auth = {
  user: {
    ...payload,
    id: dbUser?.id,
  },
};
```

### 📝 Key API Endpoints

#### Authentication APIs (`/api/app/auth/`)
- **POST** `/login` - User authentication with Cognito
- **POST** `/signup` - User registration
- **POST** `/forgot-password` - Password reset initiation
- **POST** `/reset-password` - Password reset completion
- **POST** `/change-password` - Password change for authenticated users
- **POST** `/refresh-token` - Token refresh
- **GET** `/validate-token` - Token validation

#### Search APIs (`/api/core/search/`)
- **POST** `/text` - Text-based video search
- **POST** `/content` - Content-based search
- **GET** `/results` - Retrieve search results
- **POST** `/refresh-metadata` - Refresh search metadata

#### Content APIs (`/api/core/content/`)
- **POST** `/add` - Add new video content
- **GET** `/[id]` - Retrieve specific content

#### Credit System APIs (`/api/core/credits/`)
- **GET** `/balance` - Get user's credit balance
- **GET** `/transactions` - Get credit transaction history

#### API Key Management (`/api/app/keys/`)
- **GET** `/index` - List user's API keys
- **POST** `/create` - Create new API key
- **GET** `/[id]` - Get specific API key
- **DELETE** `/[id]` - Delete API key
- **POST** `/test-key` - Test API key validity

### 🛡️ Request/Response Patterns

#### Request Validation
```typescript
import { z } from 'zod';

const TextSearchRequestSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  limit: z.number().int().positive().max(100).optional().default(50),
});
```

#### Error Handling
```typescript
throw createError({
  statusCode: 400,
  statusMessage: 'Invalid request body',
  data: err instanceof z.ZodError ? err.errors : undefined,
});
```

#### Response Structure
```typescript
type SearchResult = {
  video_id: string;
  avg_score: number;
  max_score: number;
  video_path: string; // Signed S3 URL
  frames: FrameWithPaths[];
  responsed_in: number;
};
```

For complete API documentation, see [docs/API_ENDPOINTS.md](docs/API_ENDPOINTS.md).

---

## 6. Data/Storage Layer

### 🗄️ Database Architecture

#### PostgreSQL Schema
The application uses a well-structured PostgreSQL database with the following entities:

```mermaid
erDiagram
    organizations ||--o{ users : belongs_to
    organizations ||--|| credit_balances : has
    users ||--o{ api_keys : owns
    users ||--o{ chats : creates
    chats ||--o{ chat_results : contains
    chats ||--o{ credit_transactions : generates
    api_keys ||--o{ credit_transactions : uses
    transaction_types ||--o{ credit_transactions : categorizes

    organizations {
        uuid id PK
        text name
        text description
        text website
        text address
        timestamp created_at
    }

    users {
        uuid id PK
        uuid organization_id FK
        text cognito_sub
        text first_name
        text last_name
        text email
        timestamp created_at
    }

    credit_balances {
        uuid organization_id PK,FK
        integer balance
        timestamp updated_at
    }

    api_keys {
        uuid id PK
        uuid user_id FK
        text identifier
        text secret_hash
        boolean disabled
        boolean revoked
        text name
        timestamp expires_at
        timestamp last_used
        timestamp created_at
    }

    chats {
        uuid id PK
        uuid user_id FK
        text image_url
        text name
        text description
        timestamp created_at
    }

    chat_results {
        uuid id PK
        uuid chat_id FK
        text[] video_codes
        text message
        timestamp created_at
    }

    transaction_types {
        uuid id PK
        text name
        text description
        timestamp created_at
    }

    credit_transactions {
        uuid id PK
        uuid chat_id FK
        uuid api_key_id FK
        uuid transaction_type_id FK
        text name
        text description
        integer amount
        text auth_type
        timestamp created_at
    }
```

#### Key Features
- **UUID Primary Keys**: All tables use UUID for better scalability
- **Encryption Support**: Sensitive data encrypted using AES-256-GCM
- **Audit Trail**: Comprehensive timestamp tracking
- **Flexible Credit System**: Support for different transaction types

### 💾 Database Client & Connection

#### Connection Management
```typescript
// Database connection with encryption key support
const { db } = runtimeConfig;
const connectionString = `postgresql://${db.user}:${db.pass}@${db.host}:${db.port}/${db.name}`;

// Encryption utilities
export function encrypt(text: string): string {
  // AES-256-GCM encryption with random salt and IV
}

export function decrypt(encryptedData: string): string {
  // Decryption with auth tag validation
}
```

#### Database Client Pattern
```typescript
export class DBClient {
  async raw<T>(sql: string, params: unknown[] = []): Promise<T[]>
  async insert<T>(table: string, data: Record<string, unknown>): Promise<T>
  async find<T>(table: string, where: Record<string, unknown>): Promise<T[]>
  async findOne<T>(table: string, where: Record<string, unknown>): Promise<T | null>
  async put<T>(table: string, keyField: string, keyValue: unknown, data: Record<string, unknown>): Promise<T>
  async remove(table: string, keyField: string, keyValue: unknown): Promise<void>
  async transaction<T>(fn: (tx) => Promise<T>): Promise<T>
}
```

### ☁️ Cloud Storage (AWS S3)

#### Dual-Bucket Architecture
- **Videos Bucket** (`NUXT_S3_VIDEOS`): Stores MP4 video files
- **Frames Bucket** (`NUXT_S3_FRAMES`): Stores PNG frame images
- **Separate Credentials**: Optional dedicated credentials for frames bucket

#### Signed URL Generation
```typescript
const s3Client = new S3Client({
  region: s3.region,
  credentials: {
    accessKeyId: s3.accessKeyId,
    secretAccessKey: s3.secretAccessKey,
  },
});

// Generate pre-signed URLs for secure access
const videoPath = await getSignedUrl(s3Client, videoCmd, { expiresIn: 3600 });
```

#### File Organization
```
s3://videos-bucket/
├── platform1/
│   ├── video001/
│   │   └── video.mp4
│   └── video002/
│       └── video.mp4
└── platform2/
    └── video003/
        └── video.mp4

s3://frames-bucket/
├── platform1/
│   ├── video001/
│   │   ├── frame_001.png
│   │   └── frame_002.png
│   └── video002/
│       └── frame_001.png
└── platform2/
    └── video003/
        └── frame_001.png
```

### 🔍 External Search Integration

#### Search API Integration
- **Endpoint**: External AI-powered search service
- **Authentication**: API key-based authentication
- **Features**: Semantic text search, frame-level results
- **Response**: Scored results with metadata

For security implementation details, see [SECURITY.md](SECURITY.md).

---

## 7. Security Model

### 🛡️ Authentication & Authorization

#### AWS Cognito Integration
- **User Pool**: Centralized user management
- **JWT Tokens**: Access, ID, and refresh tokens
- **Token Validation**: Server-side verification using `aws-jwt-verify`
- **Automatic User Sync**: Database synchronization on login

#### Token Management
```typescript
// Secure cookie configuration
const secureCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

// Token storage in secure cookies
setCookie(event, 'oriane_access_token', AccessToken, {
  ...secureCookieOptions,
  maxAge: ExpiresIn || 3600
});
```

### 🔐 Data Protection

#### Encryption at Rest
- **Algorithm**: AES-256-GCM with authentication
- **Key Management**: Environment-based encryption key
- **Salt & IV**: Random generation for each encryption
- **Auth Tag**: Integrity verification

```typescript
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const salt = crypto.randomBytes(SALT_LENGTH);
  const key = crypto.scryptSync(ENCRYPTION_KEY, salt, 32);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  // ... encryption logic with auth tag
}
```

#### API Key Security
- **Hashed Storage**: API keys stored as SHA-256 hashes
- **Expiration**: Configurable expiration dates
- **Revocation**: Immediate revocation capabilities
- **Usage Tracking**: Last used timestamp tracking

### 🚦 Access Control

#### Route Protection
- **Public Routes**: Documentation, authentication endpoints
- **Protected Routes**: All other API endpoints require valid JWT
- **Role-based Access**: Organization-based access control
- **API Key Access**: Alternative authentication for programmatic access

#### Rate Limiting & Security Headers
- **CORS**: Configured for production security
- **Security Headers**: CSP, HSTS, X-Frame-Options
- **Request Validation**: Zod schema validation for all inputs
- **SQL Injection Protection**: Parameterized queries

### 🔍 Security Monitoring

#### Audit Trail
- **Authentication Events**: Login, logout, failed attempts
- **API Usage**: Request logging with user context
- **Credit Transactions**: Complete audit trail
- **Error Logging**: Security-related error tracking

For complete security documentation, see [SECURITY.md](SECURITY.md).

---

## 8. DevOps & Deployment

### 🐳 Containerization

#### Multi-stage Docker Build
The application uses a sophisticated Bun-optimized Docker build:

```dockerfile
# Stage 1: Base Bun runtime
FROM oven/bun:1 as base
WORKDIR /usr/src/app

# Stage 2: Install dependencies
FROM base AS install
# Separate dev and production dependencies

# Stage 3: Build application
FROM base AS prerelease
ENV NODE_ENV=production
RUN bun --bun run build

# Stage 4: Production runtime
FROM base AS release
USER bun
EXPOSE 3000/tcp
ENTRYPOINT ["sh", "-c", "bun run /usr/src/app/.output/server/index.mjs --host $NUXT_HOST"]
```

#### Key Benefits
- **Size Optimization**: Minimal production image
- **Security**: Non-root user execution
- **Performance**: Bun runtime optimization
- **Caching**: Optimized layer caching

### 🔄 CI/CD Pipeline

#### GitHub Actions Workflows
1. **Lint & Test** (`lint-test.yml`)
   - Code quality checks
   - Type checking
   - Unit tests
   - Triggers on PR and pushes

2. **Docker Build** (`docker-build.yml`)
   - Multi-platform builds
   - Image testing
   - Security scanning

3. **Deploy Production** (`deploy-prod.yml`)
   - AWS deployment
   - Environment-specific configs
   - Health checks

4. **Security** (`security.yml`)
   - Dependency auditing
   - SAST scanning
   - Weekly security scans

#### Semantic Release
- **Automated Versioning**: Based on conventional commits
- **Changelog Generation**: Automatic release notes
- **GitHub Releases**: Automated release creation
- **NPM Publishing**: Optional package publishing

### 🚀 Production Deployment

#### Entry Point
```bash
bun run .output/server/index.mjs --host 0.0.0.0
```

#### Environment Configuration
- **Runtime**: Bun for optimal performance
- **Port**: 3000 (configurable)
- **Host**: 0.0.0.0 for container networking
- **Health Checks**: Built-in Nuxt health endpoints

#### Scaling Considerations
- **Horizontal Scaling**: Stateless design enables easy scaling
- **Load Balancing**: Application-level load balancer compatibility
- **Database Connection Pooling**: PostgreSQL connection management
- **CDN Integration**: S3 with CloudFront for global distribution

For detailed deployment documentation, see [docs/DEVOPS_DEPLOYMENT.md](docs/DEVOPS_DEPLOYMENT.md).

---

## 9. Environment/Config Cheatsheet

### 📋 Environment Variables Reference

#### Application Configuration
```bash
# Application
NUXT_APP_VERSION=1.0.0           # Application version
NUXT_LOGO_URL=                   # Custom logo URL
NUXT_WHATSAPP_NUMBER=            # Support contact
NUXT_VALIDATE_AUTH_EVERY_MINUTES=15  # Auth validation interval

# UI Pro License
NUXT_UI_PRO_LICENSE=             # Nuxt UI Pro license key
```

#### Database Configuration
```bash
# PostgreSQL Database
NUXT_DB_HOST=localhost           # Database host
NUXT_DB_PORT=5432               # Database port
NUXT_DB_NAME=oriane_app         # Database name
NUXT_DB_USER=oriane_user        # Database user
NUXT_DB_PASS=secure_password    # Database password
NUXT_DB_ENCRYPTION_KEY=         # Data encryption key (32 chars)
```

#### AWS Services Configuration
```bash
# AWS Cognito (Authentication)
NUXT_COGNITO_REGION=us-east-1           # AWS region
NUXT_COGNITO_USER_POOL_ID=              # User pool ID
NUXT_COGNITO_CLIENT_ID=                 # App client ID
NUXT_COGNITO_CLIENT_SECRET=             # App client secret
NUXT_COGNITO_REDIRECT_URI=              # OAuth redirect URI
NUXT_COGNITO_LOGOUT_URI=                # OAuth logout URI

# AWS S3 (Storage)
NUXT_S3_APP=oriane-app                  # App bucket name
NUXT_S3_VIDEOS=oriane-videos            # Videos bucket name
NUXT_S3_FRAMES=oriane-frames            # Frames bucket name
NUXT_S3_REGION=us-east-1                # S3 region
NUXT_S3_ACCESS_KEY=                     # S3 access key
NUXT_S3_SECRET_ACCESS_KEY=              # S3 secret key

# S3 Frames (Optional separate credentials)
NUXT_S3_FRAMES_ACCESS_KEY=              # Frames bucket access key
NUXT_S3_FRAMES_SECRET_ACCESS_KEY=       # Frames bucket secret key
```

#### External Services
```bash
# Search API
NUXT_SEARCH_API_URL=https://api.search.example.com  # External search service
NUXT_SEARCH_API_KEY=                                # Search API key

# Admin Server
NUXT_ADMIN_SERVER=https://admin.example.com         # Admin interface URL
```

### ⚙️ Configuration Patterns

#### Development Setup
```bash
# Copy sample environment
cp .env.sample .env

# Install dependencies
bun install

# Start development server
bun run dev
```

#### Production Setup
```bash
# Build application
bun run build

# Preview production build
bun run preview

# Run production server
bun run start
```

#### Docker Setup
```bash
# Build Docker image
docker build -t oriane-app:latest .

# Run container
docker run -p 3000:3000 \
  --env-file .env.production \
  oriane-app:latest
```

### 🔧 Configuration Validation

#### Runtime Config Schema
```typescript
runtimeConfig: {
  // Private (server-only)
  adminServerUrl: process.env.NUXT_ADMIN_SERVER,
  searchApiUrl: process.env.NUXT_SEARCH_API_URL,
  searchApiKey: process.env.NUXT_SEARCH_API_KEY,
  
  // Public (client-accessible)
  public: {
    version: process.env.NUXT_APP_VERSION || '0.0.1',
    validateAuthEveryMinutes: process.env.NUXT_VALIDATE_AUTH_EVERY_MINUTES || '15',
  }
}
```

#### Environment-specific Configs
- **Development**: Local services, debug logging
- **Staging**: Production-like with test data
- **Production**: Secure, optimized, monitored

---

## 10. Future Work / Extension Points

### 🚀 Planned Features

#### Enhanced Search Capabilities
- **Visual Search**: Upload image to find similar video frames
- **Audio Search**: Search by audio content or speech-to-text
- **Advanced Filters**: Date range, video duration, quality filters
- **Saved Searches**: Bookmark and replay search queries
- **Search Analytics**: User search behavior insights

#### User Experience Improvements
- **Real-time Collaboration**: Multi-user video annotation
- **Offline Support**: PWA capabilities for offline viewing
- **Mobile App**: Native iOS/Android applications
- **Accessibility**: WCAG 2.1 AA compliance
- **Dark/Light Theme**: Enhanced theming system

#### Content Management
- **Batch Upload**: Multiple video upload with progress tracking
- **Video Processing**: Automatic transcoding and optimization
- **Metadata Management**: Rich metadata editing interface
- **Content Categorization**: AI-powered content tagging
- **Duplicate Detection**: Automatic duplicate content identification

### 🏗️ Technical Enhancements

#### Performance Optimizations
- **Edge Caching**: Implement CDN caching strategies
- **Database Optimization**: Query optimization and indexing
- **Lazy Loading**: Progressive video and image loading
- **Bundle Splitting**: Advanced code splitting strategies
- **Service Workers**: Background sync and caching

#### Infrastructure Scaling
- **Microservices**: Break down monolith into services
- **Message Queues**: Asynchronous processing with Redis/RabbitMQ
- **Auto-scaling**: Kubernetes deployment with HPA
- **Multi-region**: Global deployment with data replication
- **Monitoring**: Advanced observability with OpenTelemetry

#### Security Enhancements
- **Zero Trust**: Implement zero-trust security model
- **SSO Integration**: Enterprise SSO providers
- **MFA**: Multi-factor authentication
- **Data Compliance**: GDPR, CCPA compliance features
- **Audit Logging**: Enhanced security audit trails

### 🔌 Integration Points

#### Third-party Integrations
- **Analytics**: Google Analytics, Mixpanel integration
- **CRM**: Salesforce, HubSpot connectivity
- **Storage**: Additional cloud storage providers
- **Communication**: Slack, Teams notifications
- **Video Platforms**: YouTube, Vimeo import/export

#### API Extensions
- **GraphQL**: Alternative API with GraphQL
- **Webhooks**: Event-driven integrations
- **Bulk Operations**: Batch API endpoints
- **Rate Limiting**: Advanced rate limiting strategies
- **API Versioning**: Version management system

#### Development Tools
- **Testing**: E2E testing with Playwright
- **Documentation**: Interactive API documentation
- **Development**: Enhanced dev tools and debugging
- **Code Quality**: Advanced linting and formatting
- **Performance**: Bundle analysis and optimization tools

### 📊 Business Intelligence

#### Analytics & Reporting
- **Usage Analytics**: Detailed user behavior tracking
- **Performance Metrics**: Application performance monitoring
- **Business Reports**: Revenue and usage reporting
- **Custom Dashboards**: User-configurable analytics
- **Data Export**: CSV, JSON, API data exports

#### Machine Learning
- **Recommendation Engine**: Personalized content recommendations
- **Search Optimization**: ML-powered search result ranking
- **Anomaly Detection**: Unusual usage pattern detection
- **Predictive Analytics**: Usage and capacity planning
- **Content Classification**: Automatic content categorization

### 🛠️ Developer Experience

#### Development Environment
- **Hot Reload**: Enhanced development server
- **Testing**: Comprehensive testing framework
- **Debugging**: Advanced debugging tools
- **Documentation**: Interactive component documentation
- **Code Generation**: Automated boilerplate generation

#### Deployment & Operations
- **Infrastructure as Code**: Terraform/CDK deployment
- **Monitoring**: Comprehensive application monitoring
- **Logging**: Centralized log management
- **Alerting**: Intelligent alert management
- **Backup & Recovery**: Automated backup strategies

---

## 📖 Related Documentation

For more detailed information on specific aspects of the application:

- **[API Endpoints](docs/API_ENDPOINTS.md)** - Complete API reference
- **[Security Implementation](SECURITY.md)** - Security measures and best practices
- **[Architecture Details](server/ARCHITECTURE.md)** - Deep-dive into system architecture
- **[DevOps & Deployment](docs/DEVOPS_DEPLOYMENT.md)** - Deployment and CI/CD processes
- **[Search Implementation](docs/SEARCH_IMPLEMENTATION.md)** - Search feature documentation
- **[Audit Reports](AUDIT_SUMMARY.md)** - Security and performance audit results
- **[CI/CD Setup](CI_CD_SETUP.md)** - Continuous integration and deployment
- **[Performance Guide](PERFORMANCE_OPTIMIZATIONS.md)** - Performance optimization strategies

---

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Follow the coding standards** (ESLint, TypeScript)
4. **Write tests** for new functionality
5. **Update documentation** as needed
6. **Commit changes** using conventional commits
7. **Push to the branch** (`git push origin feature/amazing-feature`)
8. **Open a Pull Request**

## 📄 License

This project is proprietary and confidential. All rights reserved.

---

*Last updated: January 2025*
*Version: 1.0.0*
