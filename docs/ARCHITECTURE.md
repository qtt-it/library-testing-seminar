---
title: Architecture
type: reference
status: active
updated: 2026-12-20
---

# Architecture

## System context

```text
Browser
  │  Next.js App Router + next-intl
  │  /api proxy
  ▼
Spring Boot REST API ─── PostgreSQL + Flyway
  │
  └── Open Library adapter (optional metadata enrichment)
```

The browser never calls Open Library directly. It receives one stable `BookDetailResponse` from the API. If Open Library cannot respond, the local catalogue, availability, borrowing, and return flow remain usable; description metadata is simply absent.

## Backend boundaries

```text
api/              HTTP input/output, validation, localized errors
application/      use-case orchestration and transactions
application/port/ storage and external-service interfaces
service/          pure business decisions: LoanService, FeeCalculator
model/            Book, Member, Loan and their state
repository/       JPA/PostgreSQL and Open Library adapters
```

Dependency direction points inward. `api` and `repository` depend on the application/domain layers; the application layer depends on port interfaces, not JPA or HTTP clients. A new external service must implement a port rather than be called from a controller or React component.

## Frontend boundaries

```text
app/          route pages, metadata, loading states, layouts
components/   reusable visual and interactive components
lib/api.ts    typed HTTP boundary and error decoding
lib/types.ts  shared client-side API shapes
libs/i18n/    shared translated copy consumed by both applications
```

Pages coordinate UI state. They do not calculate late fees, borrowing eligibility, or renewal eligibility. Those decisions come from backend responses so one rule is tested in one place.

## Main request flows

### Borrow a book

1. The catalogue loads a paginated `GET /api/books` response.
2. The user asks to borrow; the client sends `POST /api/loans/borrow`.
3. `LoanApplicationService` finds the member and delegates the policy decision to `LoanService`.
4. On success, the transaction saves the loan, decrements book availability, and increments the member borrow count.
5. The API returns an `ActionResult`; the frontend displays the translated result and refreshes its page.

### Renew a loan

1. The user selects a new due date; the client converts it to a requested 1–7-day extension.
2. The client sends `POST /api/loans/{loanId}/renew?days={1..7}`.
3. The service validates the request and checks active status, overdue status, reservation, and renewal limit.
4. The response contains the selected day count and resulting due date. Renewal itself has no fee; late fee estimates are a distinct calculation.

### Book detail

1. `GET /api/books/{bookId}` reads local availability and bibliographic identifiers.
2. `BookMetadataSource` resolves the Open Library work and caches a best-effort description/subjects response.
3. The response labels the source URL so the UI never presents external metadata as locally authored content.

## Data ownership

| Data | Owner | Notes |
| --- | --- | --- |
| Members, books, loans | PostgreSQL/Flyway | Authoritative operational records. |
| Availability, loan status, due date | Backend | Never derived in the UI. |
| Description, subjects, cover reference | Open Library adapter | Enrichment only; failure must not block circulation. |
| UI locale | `LOCALE` cookie and `libs/i18n` | Same translation keys are used by frontend and backend error messages. |

