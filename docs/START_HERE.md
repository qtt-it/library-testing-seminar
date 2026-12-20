---
title: Start here
type: guide
status: active
updated: 2026-12-20
---

# Start here

## Read in this order

1. [Architecture](ARCHITECTURE.md) to understand where a change belongs.
2. [Business rules](specs/business-rules.md) before changing borrowing, renewal, return, or fee code.
3. The matching [frontend](framework/frontend-conventions.md) or [backend](framework/backend-conventions.md) convention before implementation.
4. [Testing strategy](practices/testing-strategy.md) before declaring a change complete.

## Local prerequisites

| Tool | Supported version | Why |
| --- | --- | --- |
| Java | 17 | Spring Boot build, JUnit, and JaCoCo instrumentation. |
| Node.js | current LTS | Next.js and Vitest. |
| Docker Compose | v2 | PostgreSQL and optional Selenium Grid/full-stack stack. |

Use Java 17 explicitly when a workstation has several JDKs. JaCoCo 0.8.12 does not analyse newer Java bytecode reliably.

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
```

## Daily commands

```bash
# Backend unit + white-box/black-box suite and JaCoCo report
cd backend && mvn tes sptotless:check

# Database-backed HTTP contract suite (requires `docker compose up -d postgres`)
cd backend && mvn test -Pintegration

# Frontend quality gates
cd frontend && npm run format:check && npm run typecheck && npm run lint && npm test

# Browser flows (start API and web app first)
cd frontend && npm run test:e2e

# Production build
cd frontend && npm run build
cd backend && mvn package -DskipTests
```

For the Docker stack, run `docker compose up -d --build` from the repository root. The root README lists ports and seeded accounts.

