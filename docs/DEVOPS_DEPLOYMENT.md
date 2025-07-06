# DevOps & Deployment Pipeline

This document outlines the complete DevOps and deployment pipeline for the Oriane App, built with Nuxt 3 and powered by Bun.

## 📋 Table of Contents

- [Bun-based Dockerfile Multistage Build](#bun-based-dockerfile-multistage-build)
- [GitHub Actions Workflows](#github-actions-workflows)
- [Production Entry Point](#production-entry-point)
- [Semantic Release Guidelines](#semantic-release-guidelines)
- [Compatibility Date Configuration](#compatibility-date-configuration)
- [Environment Variables](#environment-variables)
- [Best Practices](#best-practices)

## 🐳 Bun-based Dockerfile Multistage Build

The project uses a sophisticated multistage Docker build process optimized for Bun runtime:

### Dockerfile Structure

```dockerfile
# Stage 1: Base image with Bun runtime
FROM oven/bun:1 as base
WORKDIR /usr/src/app

# Stage 2: Install dependencies
FROM base AS install
USER root 
RUN apt-get update && \
  apt-get install -y --no-install-recommends python3 make g++ build-essential && \
  rm -rf /var/lib/apt/lists/*

# Development dependencies
RUN mkdir -p /temp/dev
COPY package.json bun.lockb /temp/dev/
RUN cd /temp/dev && bun install --frozen-lockfile

# Production dependencies
RUN mkdir -p /temp/prod
COPY package.json bun.lockb /temp/prod/
RUN cd /temp/prod && bun install --frozen-lockfile --production

# Stage 3: Build application
FROM base AS prerelease
COPY --from=install /temp/dev/node_modules /usr/src/app/node_modules
COPY . /usr/src/app
ENV NODE_ENV=production
RUN bun --bun run build

# Stage 4: Production runtime
FROM base AS release
WORKDIR /usr/src/app
COPY --from=install /temp/prod/node_modules /usr/src/app/node_modules
COPY --from=prerelease /usr/src/app/.output /usr/src/app/.output
COPY package.json /usr/src/app/
USER bun
EXPOSE 3000/tcp
ENV NUXT_HOST=0.0.0.0
ENTRYPOINT ["sh", "-c", "bun run /usr/src/app/.output/server/index.mjs --host $NUXT_HOST"]
```

### Key Features

1. **Multistage Build**: Separates build environment from runtime environment
2. **Dependency Optimization**: Separate installation of dev and production dependencies
3. **Security**: Runs as non-root user in production
4. **Performance**: Uses Bun's native runtime for both build and execution
5. **Size Optimization**: Only includes necessary files in final image

### Build Process

1. **Base Stage**: Sets up Bun runtime and working directory
2. **Install Stage**: Installs system dependencies and packages
3. **Prerelease Stage**: Builds the application with all dependencies
4. **Release Stage**: Creates minimal production image with only runtime dependencies

## 🔄 GitHub Actions Workflows

The project includes comprehensive CI/CD workflows with status badges:

### Workflow Badges

```markdown
[![Lint & Test](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/lint-test.yml/badge.svg)](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/lint-test.yml)
[![Docker Build](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/docker-build.yml/badge.svg)](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/docker-build.yml)
[![Deploy Production](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/deploy-prod.yml/badge.svg)](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/deploy-prod.yml)
[![Security](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/security.yml/badge.svg)](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/security.yml)
```

### Workflow Structure

#### 1. Lint & Test (`lint-test.yml`)

```yaml
name: Lint & Test
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v2
        with:
          bun-version: 1
      - run: bun install --frozen-lockfile
      - run: bun run lint
      - run: bun run type-check
      - run: bun run test
```

#### 2. Docker Build (`docker-build.yml`)

```yaml
name: Docker Build
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  docker-build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      - name: Build Docker image
        run: |
          docker build -t oriane-app:latest .
          docker run --rm oriane-app:latest --version
```

#### 3. Deploy Production (`deploy-prod.yml`)

```yaml
name: Deploy Production
on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      - name: Deploy to production
        run: |
          # Deploy logic here
          echo "Deploying to production..."
```

#### 4. Security (`security.yml`)

```yaml
name: Security
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 6 * * 1' # Weekly on Monday

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run dependency audit
        run: |
          bun audit
      - name: Run security scanning
        uses: github/super-linter@v5
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

## 🚀 Production Entry Point

The production deployment uses the following entry point:

```bash
bun run .output/server/index.mjs --host 0.0.0.0
```

### Key Configuration

- **Runtime**: Bun native runtime for optimal performance
- **Server File**: `.output/server/index.mjs` (generated by Nuxt build)
- **Host Binding**: `0.0.0.0` to accept connections from any IP
- **Port**: 3000 (default, configurable via environment)

### Environment Variables

```dockerfile
ENV NUXT_HOST=0.0.0.0
ENV NODE_ENV=production
```

### Production Considerations

1. **Performance**: Bun runtime provides faster startup and execution
2. **Security**: Non-root user execution
3. **Monitoring**: Health checks and logging enabled
4. **Scaling**: Horizontal scaling ready

## 📦 Semantic Release Guidelines

The project follows semantic versioning and automated release processes:

### Version Strategy

- **Major** (x.0.0): Breaking changes
- **Minor** (0.x.0): New features, backward compatible
- **Patch** (0.0.x): Bug fixes, backward compatible

### Commit Convention

```bash
# Feature
feat: add new search functionality

# Bug fix
fix: resolve authentication issue

# Breaking change
feat!: redesign API endpoints

# Documentation
docs: update deployment guide

# Performance
perf: optimize image loading

# Refactor
refactor: improve code structure
```

### Release Configuration

Create `.releaserc.json` for semantic-release:

```json
{
  "branches": ["main"],
  "plugins": [
    "@semantic-release/commit-analyzer",
    "@semantic-release/release-notes-generator",
    "@semantic-release/changelog",
    "@semantic-release/npm",
    "@semantic-release/github",
    "@semantic-release/git"
  ]
}
```

### Automated Release Workflow

```yaml
name: Release
on:
  push:
    branches: [main]

jobs:
  release:
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: oven-sh/setup-bun@v2
      - run: bun install --frozen-lockfile
      - run: bunx semantic-release
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

## 🔧 Compatibility Date Configuration

The project specifies compatibility date in `nuxt.config.ts`:

```typescript
export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  // ... other configuration
})
```

### Purpose

- **Feature Stability**: Locks in feature set for predictable behavior
- **Breaking Changes**: Prevents unexpected breaking changes in dependencies
- **Long-term Maintenance**: Ensures consistent behavior across environments

### Best Practices

1. **Regular Updates**: Review and update compatibility date quarterly
2. **Testing**: Thoroughly test before updating compatibility date
3. **Documentation**: Document any breaking changes when updating
4. **Gradual Migration**: Update incrementally rather than large jumps

## 🌍 Environment Variables

### Production Environment

```bash
# Application
NUXT_HOST=0.0.0.0
NODE_ENV=production
NUXT_APP_VERSION=1.0.0

# Database
NUXT_DB_HOST=prod-db.example.com
NUXT_DB_PORT=5432
NUXT_DB_NAME=oriane_prod
NUXT_DB_USER=oriane_user
NUXT_DB_PASS=secure_password
NUXT_DB_ENCRYPTION_KEY=encryption_key

# AWS Services
NUXT_S3_APP=oriane-app-prod
NUXT_S3_VIDEOS=oriane-videos-prod
NUXT_S3_FRAMES=oriane-frames-prod
NUXT_S3_REGION=us-east-1
NUXT_S3_ACCESS_KEY=access_key
NUXT_S3_SECRET_ACCESS_KEY=secret_key

# Authentication
NUXT_COGNITO_REGION=us-east-1
NUXT_COGNITO_USER_POOL_ID=pool_id
NUXT_COGNITO_CLIENT_ID=client_id
NUXT_COGNITO_CLIENT_SECRET=client_secret

# External Services
NUXT_SEARCH_API_URL=https://api.search.example.com
NUXT_SEARCH_API_KEY=search_api_key
NUXT_ADMIN_SERVER=https://admin.example.com

# UI Pro License
NUXT_UI_PRO_LICENSE=license_key
```

## 🎯 Best Practices

### Docker

1. **Multi-stage builds**: Separate build and runtime environments
2. **Layer caching**: Optimize layer order for better caching
3. **Security**: Use non-root users and minimal base images
4. **Health checks**: Implement proper health check endpoints

### CI/CD

1. **Parallel execution**: Run tests and builds in parallel when possible
2. **Caching**: Cache dependencies and build artifacts
3. **Security scanning**: Regular dependency and code security scans
4. **Environment parity**: Ensure development and production environments match

### Deployment

1. **Zero-downtime**: Implement blue-green or rolling deployments
2. **Monitoring**: Comprehensive logging and monitoring
3. **Rollback strategy**: Quick rollback procedures for failed deployments
4. **Performance**: Regular performance monitoring and optimization

### Security

1. **Secrets management**: Use GitHub Secrets for sensitive data
2. **Dependency scanning**: Regular vulnerability scanning
3. **Access control**: Principle of least privilege
4. **Network security**: Proper firewall and network configuration

---

This documentation provides a comprehensive overview of the DevOps and deployment pipeline. For specific implementation details, refer to the individual workflow files and configuration files in the repository.
