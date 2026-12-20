---
title: Documentation index
type: readme
status: active
updated: 2026-12-20
---

# Library Testing Seminar documentation

This documentation is the engineering reference for the Hoa Sen University library lending demo. It is intentionally separated from the root [README](../README.md): the README explains how to run the seminar project, while this directory explains how to change it safely.

| Area | Purpose |
| --- | --- |
| [START_HERE.md](START_HERE.md) | Local setup, supported runtime versions, and a short onboarding path. |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System context, clean-architecture boundaries, data ownership, and request flow. |
| [specs/](specs/README.md) | Product behaviour, business rules, and the REST contract. |
| [framework/](framework/README.md) | Frontend and backend conventions that keep the two applications consistent. |
| [practices/](practices/README.md) | Development, testing, coverage, review, and release checks. |
| [jira-import.csv](jira-import.csv) | Jira import sheet for the seminar backlog and test work. |

## Source of truth

- Behaviour is defined in the product specifications and enforced by backend domain/application tests.
- API shape is defined in the controllers and verified by integration tests that assert status codes and response fields.
- Vietnamese and English user-facing copy comes only from `libs/i18n/vi.json` and `libs/i18n/en.json`; neither frontend nor backend owns a second translation catalogue.
- Book catalogue records are local data. Book descriptions and subjects are enriched from Open Library at read time and remain optional when that source is unavailable.

