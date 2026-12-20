---
title: Definition of done
type: checklist
status: active
updated: 2026-12-20
---

# Definition of done

A feature or defect is complete only when all applicable checks are true:

- [ ] Behaviour and edge cases are stated or updated in `docs/specs/`.
- [ ] Code respects the frontend/backend convention and clean-architecture boundary.
- [ ] Both Vietnamese and English i18n keys exist for new user-visible text and API feedback.
- [ ] The UI provides loading, empty/error, and pending-action feedback where the feature fetches or mutates data.
- [ ] Accessibility is preserved: labelled controls, keyboard operation, focus handling, and semantic status/error feedback.
- [ ] White-box and black-box tests cover new decision/state paths; API tests assert response body fields.
- [ ] A reusable frontend component has a prop-focused test; a changed flow has Selenium coverage when appropriate.
- [ ] Format, type, lint, unit, integration, browser, and production-build gates pass for affected areas.
- [ ] JaCoCo was reviewed for changed domain/application branches.
- [ ] Database changes use a new Flyway migration and can start from an empty database.

