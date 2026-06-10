# PR Summary — Fleet Monitor: Search, Sort, Inspect, Events, Export

## What changed

### Problem

The fleet vehicle screen was functional but hard to use: search only
matched on `plate`, rows were unsortable, clicking a row did nothing,
operational events in `events.json` were invisible, and there was no
way to export data from the UI.

### What this PR ships

| Feature                                                    | File(s) changed                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------ |
| Multi-field search (plate, make, model, VIN, account name) | `vehicle-list.ts`, `vehicle-list.html`                       |
| Sortable columns with toggle direction                     | `vehicle-list.ts`, `vehicle-list.html`                       |
| Status-count summary bar with one-click filter             | `vehicle-list.ts`, `vehicle-list.html`                       |
| 25-row pagination, resets on filter change                 | `vehicle-list.ts`, `vehicle-list.html`                       |
| Detail drawer (VIN, device, account, coords, Maps link)    | `vehicle-list.ts`, `vehicle-list.html`                       |
| Last 5 non-routine operational events in drawer            | `vehicle-list.ts`, `vehicle-list.html`, `vehicle.service.ts` |
| Client-side CSV export of filtered rows                    | `vehicle.service.ts`                                         |
| Loading skeleton + error banner                            | `vehicle-list.html`, `vehicle-list.scss`                     |
| Esc closes drawer                                          | `vehicle-list.ts`                                            |
| `TitleCasePipe` (underscore status labels)                 | `src/app/shared/title-case.pipe.ts`                          |
| `getFleetData()` forkJoin (vehicles + accounts)            | `vehicle.service.ts`                                         |
| Event indexing helpers                                     | `vehicle.service.ts`                                         |

### Key implementation notes

**`filteredVehicles` is a `computed()` signal**, not a template method.
It only re-evaluates when signal dependencies change.

**Events are indexed once** via `indexEventsByVehicle()` into a
`Map<vehicle_id, FleetEvent[]>` sorted newest-first. The drawer calls
`getOperationalEventsForVehicle()` which filters out `gps_ping` and
returns up to 5 events. Events load in parallel with fleet data; a
failure sets `eventsLoadError` but does not block the table.

**CSV export** uses `buildCsvContent()` (testable) then `Blob` +
`URL.createObjectURL`. Double-quotes in cell values are escaped.

**Pagination** uses `pagedVehicles` computed from `filteredVehicles`.
An `effect()` resets `currentPage` to 1 when query or status changes,
and clamps the page if the filtered set shrinks.

---

## What I chose NOT to do (and why)

- **Embedded map view:** Tile provider decision, clustering at 500+
  points, layout with drawer. Google Maps deep-link covers per-vehicle
  spatial lookup for v1.
- **Full event timeline:** 3,498 events need filters and pagination.
  Last-5 operational events covers exception monitoring for this slice.
- **Account dropdown:** Free-text search already matches account names.
- **Virtual scroll:** 500 rows with pagination is sufficient.

---

## Known limitations

- Nulls in "Last Seen" sort as empty string → appear **first** in
  ascending order. Documented and tested.
- Events failure is non-blocking; drawer shows "Events unavailable."
- Export is synchronous; fine at 500 rows.
- CSS component budget raised to 8 kB in `angular.json` (was 6.4 kB).

---

## Rollout risk and observability

**Risk level: Low.** Additive UI over a static dataset. No API contract
changes, no auth, no new routes.

**Regression signals:**

- `npm test` — all specs pass
- `npm run build` — clean production bundle
- `npm run lint` — Prettier check

**Production signals:**

- Session replay: search usage, drawer opens, export clicks
- Sentry: errors in `exportCsv` or event indexing
- Support tickets: "can't find vehicle" should decrease

---

## How to run

```bash
nvm use
npm install
npm start
npm test
npm run build
npm run lint
```
