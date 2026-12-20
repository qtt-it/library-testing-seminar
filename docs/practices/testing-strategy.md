---
title: Testing strategy and coverage
type: practice
status: active
updated: 2026-12-20
---

# Testing strategy and coverage

## Test pyramid and purpose

| Layer | Location | Evidence | Purpose |
| --- | --- | --- | --- |
| White-box unit | `backend/src/test/.../whitebox` | statement/branch cases and JaCoCo | Exercise decision paths in fee and lending logic. |
| Black-box unit | `backend/src/test/.../blackbox` | boundary values, decision tables, state transitions | Prove behaviour from rules without depending on implementation structure. |
| Application unit | `backend/src/test/.../application` | fake ports, asserted state and operations | Cover orchestration/refusal branches without a database. |
| HTTP integration | `backend/src/test/.../integration` | status + every important JSON field | Verify controllers, validation, i18n, and an isolated PostgreSQL/Flyway schema. |
| Frontend unit/component | `frontend/src/**/*.test.{ts,tsx}` | props, rendering, interaction | Verify utilities and reusable React components with typed props. |
| Cross-browser E2E | `backend/src/test/.../e2e` | Selenium Grid Chrome + Firefox against the Docker PostgreSQL stack | Confirm the composed application works in more than one browser. |

## Required cases for policy changes

- Every numeric rule receives lower boundary, exact boundary, and upper boundary cases.
- Every decision table condition receives both outcomes across a minimal set of cases.
- Every state transition has a valid path and a refused path that asserts state remains correct.
- Every API test checks both status and response body fields, including localized reason/error values where relevant.
- Every new reusable frontend component gets a prop-based render/interaction test; a browser test does not replace that unit-level responsibility.

## JaCoCo interpretation

Run `mvn test` and open `backend/target/site/jacoco/index.html`. Treat the report as a diagnostic, not as an excuse to test framework boilerplate:

- Prioritise branch coverage in `service` and `application`, where business decisions live.
- Controllers and persistence adapters are verified by contract/integration tests; their generated/JPA wiring is not a domain coverage target.
- Investigate every missed branch in changed production code. Either add a meaningful test or document why the branch is an infrastructure failure path covered at another layer.

The CI workflow runs independent backend unit, integration, frontend quality, and browser lanes so an expensive browser failure does not hide a unit-test regression.

