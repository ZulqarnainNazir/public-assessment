# Submission Checklist

Implementation tracker for the Zenduit Stage 2 assessment.

## Tier A — Submission hygiene

- [x] Rewrite `README.md` as candidate submission README
- [x] Add `.nvmrc` → Node 22
- [x] Add `"lint": "prettier --check ."` to `package.json`
- [x] Add `.prettierignore`
- [x] Fix CSS budget in `angular.json` → 8 kB warning / 12 kB error
- [x] Fix doc drift across all deliverable markdown files
- [x] Add `last_seen` null-sort honesty test
- [x] Add page-reset-on-filter-change tests
- [x] Add Esc closes drawer (handler + tests)
- [x] Space on row uses `preventDefault` (no page scroll)
- [x] Page clamp when filtered set shrinks
- [x] Git commit with clean message (`b533289`)
- [ ] Push branch `zee-dev-assessment`
- [ ] Record Loom demo (~5 min)

## Tier B — Events in drawer

- [x] Load events on init via `getEvents()`
- [x] Index by `vehicle_id` with `indexEventsByVehicle()`
- [x] `computed()` drawer events via `getOperationalEventsForVehicle()`
- [x] Skip routine `gps_ping` events
- [x] Empty state when no operational events
- [x] Non-blocking error state when events fail to load
- [x] Drawer UI section with accessible markup
- [x] Service tests: indexing + operational filter
- [x] Component tests: events for vehicle + empty state

## Tier C — Extra test coverage

- [x] CSV `buildCsvContent` test (header + quote escaping)
- [x] CSV null-location empty lat/lng test

## Explicitly deferred

- [ ] Embedded map view (documented in README + mini brief)
- [ ] Full event timeline
- [ ] Account dropdown filter
- [ ] Virtual scroll / date-range filters

## Pre-submit verification

- [x] `nvm use && npm test` — 62/62 passing
- [x] `npm run build` — clean
- [x] `npm run lint` — clean
- [ ] `npm run build` — no errors
- [ ] `npm run lint` — no formatting issues
- [ ] Manual QA pass on `SELF_QA_CHECKLIST.md`
