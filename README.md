# Oriane App – Nuxt 3 (Bun Powered)

[![Lint & Test](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/lint-test.yml/badge.svg)](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/lint-test.yml)
[![Docker Build](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/docker-build.yml/badge.svg)](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/docker-build.yml)
[![Deploy Production](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/deploy-prod.yml/badge.svg)](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/deploy-prod.yml)
[![Security](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/security.yml/badge.svg)](https://github.com/Orianexyz/OrianeApp-nuxt/actions/workflows/security.yml)

Welcome to the **Oriane App** repository. This project is a Nuxt 3 application backed by a clean-architecture server, a comprehensive security stack, and a **Bun-based** development workflow.

## 📚 Documentation index

| File | Summary |
|------|---------|
| [server/ARCHITECTURE.md](server/ARCHITECTURE.md) | Elaborates on the Ports & Adapters architecture, directory layout, dependency-injection registry, and migration strategy. |
| [API_ENDPOINTS.md](API_ENDPOINTS.md) | Exhaustive reference for every API route (authentication, content upload, search, credits, etc.) with request/response examples. |
| [SECURITY.md](SECURITY.md) | Implementation guide for secrets management, authentication flows, rate-limiting, database encryption, security headers and testing procedures. |
| [AUDIT_SUMMARY.md](AUDIT_SUMMARY.md) | Executive audit summary highlighting strengths, critical issues, performance bottlenecks and the immediate action plan. |
| [AUDIT_REPORT.md](AUDIT_REPORT.md) | Full technical audit report with C4 diagrams, module analysis, route inventory, database schema review and recommendations. |
| [i18n/README.md](i18n/README.md) | Placeholder for internationalisation (i18n) module documentation. |
| [CI_CD_SETUP.md](CI_CD_SETUP.md) | CI/CD pipeline overview, GitHub Actions workflows, secrets configuration, deployment strategy, and semantic release guidelines. |
| [PERFORMANCE_OPTIMIZATIONS.md](PERFORMANCE_OPTIMIZATIONS.md) | Comprehensive guide to build-time and runtime performance improvements, bundle analysis, and monitoring instructions. |
| [docs/CICD.md](docs/CICD.md) | In-depth CI/CD workflow reference covering lint-test, docker-build, deploy-prod, and release pipelines. |
| [docs/API_ENDPOINTS.md](docs/API_ENDPOINTS.md) | Exhaustive reference for every API route (authentication, content upload, search, credits, etc.) with request/response examples. |
| [docs/AUDIT_SUMMARY.md](docs/AUDIT_SUMMARY.md) | Executive audit summary highlighting strengths, critical issues, performance bottlenecks and the immediate action plan. |
| [docs/AUDIT_REPORT.md](docs/AUDIT_REPORT.md) | Full technical audit report with C4 diagrams, module analysis, route inventory, database schema review and recommendations. |
| [docs/CI_CD_SETUP.md](docs/CI_CD_SETUP.md) | CI/CD pipeline overview, GitHub Actions workflows, secrets configuration, deployment strategy, and semantic release guidelines. |
| [docs/PERFORMANCE_OPTIMIZATIONS.md](docs/PERFORMANCE_OPTIMIZATIONS.md) | Comprehensive guide to build-time and runtime performance improvements, bundle analysis, and monitoring instructions. |
|| [docs/OBSERVABILITY.md](docs/OBSERVABILITY.md) | Detailed observability, logging, tracing, and error-monitoring setup using Pino, OpenTelemetry, and Sentry. |
|| [docs/DEVOPS_DEPLOYMENT.md](docs/DEVOPS_DEPLOYMENT.md) | Complete DevOps and deployment pipeline documentation covering Dockerfile, GitHub Actions workflows, and production deployment. |

## ⚡ Quick start

### 1. Install dependencies (Bun)

```bash
bun install
```

> Bun is the recommended package manager and runtime for this repository. You can still use `npm`, `pnpm`, or `yarn` if required.

### 2. Run the development server

```bash
bun run dev
```

The application will be available at <http://localhost:3000>.

### 3. Build for production

```bash
bun run build
```

### 4. Preview the production build locally

```bash
bun run preview
```

For additional Nuxt-specific guidance, see the [official documentation](https://nuxt.com/docs/getting-started/introduction).

## 🔐 S3 Bucket Credentials

This application uses a dual-bucket setup for AWS S3 storage:

- **Main bucket**: Used for general video storage (configured with `NUXT_S3_ACCESS_KEY` and `NUXT_S3_SECRET_ACCESS_KEY`)
- **Frames bucket**: Used specifically for frame storage (configured with `NUXT_S3_FRAMES_ACCESS_KEY` and `NUXT_S3_FRAMES_SECRET_ACCESS_KEY`)

The frames bucket uses dedicated credentials to ensure proper access to the `oriane-frames` S3 bucket. If the frames-specific credentials are not provided, the application will fall back to using the main bucket credentials.

## 📂 API Usage Examples

### Retrieve Content by ID

Use the following `curl` command to retrieve content by its ID:

```bash
curl -X GET "http://localhost:3000/api/core/content/{id}" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

Replace `{id}` with the content ID and `YOUR_ACCESS_TOKEN` with your actual access token.

### Upload Content Files

Use the following `curl` command to upload content files:

```bash
curl -X POST "http://localhost:3000/api/core/content/add" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "files=@/path/to/your/file1.jpg" \
  -F "files=@/path/to/your/file2.mp4"
```

Replace `/path/to/your/file1.jpg` and `/path/to/your/file2.mp4` with the paths to your files and `YOUR_ACCESS_TOKEN` with your actual access token.

---

Happy shipping! 🚀
