---
title: HTTP API contract
type: specification
status: active
updated: 2026-12-20
---

# HTTP API contract

All endpoints are served below `/api`. JSON is the request/response format. Clients send `Accept-Language: vi` or `en`; errors and operation reasons are localized by the API.

## Response conventions

| Shape | Meaning |
| --- | --- |
| `ActionResult` | `{ ok, reason, addedDays, dueDate }`; business refusals are represented without creating partial state. |
| `ApiError` | Validation or identity error `{ code, message, fields }`; `fields` maps field names to localized messages. |
| `BookPageResponse` | `{ items, page, size, totalElements, totalPages, first, last }`. |
| `LoanResponse` | Includes `borrowDate`, `dueDate`, `renewCount`, `status`, `daysLate`, and `estimatedLateFee`. |

## Endpoint inventory

| Method | Path | Request | Success response |
| --- | --- | --- |
| `POST` | `/auth/login` | `{ identifier, password }` | member record |
| `POST` | `/auth/register` | `{ fullName, username, email, password }` | created member record |
| `GET` | `/books?page=&size=&query=` | query parameters | paginated books; allowed UI sizes are 5, 10, 15, 20, 50, 100 |
| `GET` | `/books/{bookId}` | path parameter | local book plus optional Open Library metadata |
| `GET` | `/loans?memberId=` | member ID | the member's loan summaries |
| `GET` | `/loans/can-borrow?bookId=&memberId=` | book/member | `ActionResult` |
| `POST` | `/loans/borrow?bookId=&memberId=` | book/member | `ActionResult` |
| `POST` | `/loans/{loanId}/renew?days=` | 1–7 days; defaults to 7 for legacy callers | `ActionResult` with renewal detail |
| `POST` | `/loans/{loanId}/return` | path parameter | `ActionResult` |
| `GET` | `/fees/late?daysLate=&memberId=` | overdue days/member | fee quote |

## Pagination rules

- `page` is zero-based in the API and one-based in user-facing labels.
- `size` is validated server-side. A client must not rely only on the select control for limits.
- The page response supplies all pagination state; the UI must not infer last page from item count alone.

## Contract testing

`LoanApiIntegrationTest` asserts status codes and individual JSON fields for login, registration, pagination, search, borrowing, renewal boundaries, return, and fee calculation against a clean, dedicated PostgreSQL Flyway schema. New endpoints must receive the same field-level contract coverage. Docker browser flows separately exercise the deployed web application.

