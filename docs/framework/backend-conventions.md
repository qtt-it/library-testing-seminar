---
title: Backend conventions
type: standard
status: active
updated: 2026-12-20
---

# Backend conventions

## Package responsibilities

- `model`: state and domain types. Keep direct persistence annotations here only where needed by JPA.
- `service`: deterministic policy. Prefer methods that accept dates/dependencies as parameters for direct black-box and white-box tests.
- `application`: one use case per public operation. Coordinates ports, domain services, transactions, and application response objects.
- `application.port`: interfaces owned by the application layer. Do not import Spring Data or `RestClient` here.
- `repository`: port implementations for JPA or external systems.
- `api`: controller, request DTO, response DTO, and exception mapping only. Controllers must not contain circulation rules.

## Implementation rules

- Add a migration instead of modifying a historical Flyway migration.
- Change local operational data in a `@Transactional` application method so related updates are atomic.
- Use DTOs at the HTTP boundary; do not serialize JPA entities directly.
- Return a stable localized error body for input errors. Field errors use the request field name as their key.
- Add an i18n key in both `libs/i18n/vi.json` and `libs/i18n/en.json` before returning a new reason code.
- Treat Open Library enrichment as optional. Catch transport failures in the adapter and never let them block normal library operations.

## Quality gate

```bash
cd backend
mvn test spotless:check
mvn test -Pintegration
mvn verify -Pe2e -Dsurefire.skip=true
mvn package -DskipTests
```

