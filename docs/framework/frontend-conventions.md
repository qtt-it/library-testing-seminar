---
title: Frontend conventions
type: standard
status: active
updated: 2026-12-20
---

# Frontend conventions

## File placement

- Put a route in `src/app/<route>/page.tsx`; route-only loading UI is `loading.tsx` beside it.
- Put shared interactive UI in `src/components`. A component accepts typed props and has no hidden route dependency unless it is explicitly a navigation component.
- Keep HTTP request/response mapping in `src/lib/api.ts` and shared types in `src/lib/types.ts`.
- Use `libs/i18n/{vi,en}.json` for every visible string, toast, validation hint, empty state, and metadata field. Never hard-code a Vietnamese fallback inside a component.

## UI behaviour

- Public pages use `PublicHeader` and `SiteFooter`; authenticated routes use `TopBar` and still retain the footer in their layout.
- Keep controls keyboard reachable, show a visible `focus-visible` treatment, give icon-only controls an accessible name, and return focus to a closed menu/dialog trigger.
- Use native form controls where possible. A styled native `<select>` keeps keyboard and screen-reader semantics.
- Destructive or irreversible-looking actions require a confirmation dialog. Return and renewal state must render pending/disabled feedback while the request is in flight.
- Lists fetch independently and show skeletons for initial loading, an actionable error state on failure, and an empty state when a successful query has no results.

## Data and rendering

- Do not calculate policy, fees, due dates, or availability in React. Render API fields and send explicit user choices only.
- A book card must link to the book detail route and should render a supplied source cover. If no cover is available, use an honest unavailable state rather than fabricated bibliographic artwork.
- Handle `RequestError` field errors next to the relevant form field and announce operation feedback through the localized toast system.

## Quality gate

```bash
cd frontend
npm run format:check
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

