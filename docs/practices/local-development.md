---
title: Local development
type: practice
status: active
updated: 2026-12-20
---

# Local development

## Fast feedback loop

Run PostgreSQL with Docker, then start the API and Next.js app separately when changing code frequently. The frontend uses same-origin `/api` and its Next.js rewrite, so browser code never needs a Docker hostname.

```bash
docker compose up -d postgres

cd backend
mvn spring-boot:run

cd frontend
npm run dev -- --port 3200
```

Before opening a pull request or handing over work, use the production build commands in [Start here](../START_HERE.md). A development server passing hot reload is not a substitute for a production build.

## Data changes

- Create the next numbered Flyway migration under `backend/src/main/resources/db/migration/`.
- Keep seeded accounts and loans deterministic because black-box, integration, and browser tests use named scenarios.
- When importing real book metadata, retain an attribution/source URL and do not invent descriptions or covers for unavailable source data.

