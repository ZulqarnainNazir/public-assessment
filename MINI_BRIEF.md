# Trax Fleet Monitor — Mini Brief

## Problem Statement

Fleet managers currently have a single-mode vehicle list that is slow to
reason about and prone to missed exceptions. Four concrete pain points
surfaced from the support feedback and code audit:

1. **Filtering is too narrow.** The original search only matches `plate`;
   fleet managers also look up vehicles by make, model, VIN, and
   account name. Missed searches mean they open records manually.

2. **No sortable columns.** The table arrives in JSON insertion order.
   Operators who need to find "the oldest vehicles in maintenance" or
   "all active vehicles alphabetically" have to mentally scan the whole
   list.

3. **No quick-inspect path.** Clicking a row does nothing. To check a
   VIN, coordinates, or account, the user must leave the screen or open
   the raw JSON. That's the "slow to reason about" complaint verbatim.

4. **No operational context at inspect time.** `events.json` holds
   harsh braking, geofence, and ignition events, but the UI never
   surfaces them — operators can't spot exceptions without leaving the
   screen.

**Secondary gap:** CSV export exists in `exports.json` but there is no
export trigger in the UI. Operators have to file a support ticket to get
data out.

---

## Assumptions

| Assumption                                                                     | Rationale                                                                                                                  |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Audience is a single fleet manager / ops user, not a multi-tenant admin        | Dataset and permissions suggest one-user-at-a-time; no login flow in scope                                                 |
| Static dataset stands in for a real API; interface contracts should not change | Brief says "static dataset" is the starting point                                                                          |
| Embedded map view is deferred for v2                                           | Tile provider decision, clustering at 500+ points, drawer layout — Google Maps deep-link covers per-vehicle spatial lookup |
| Export should be client-side CSV (no server round-trip)                        | Matches the exports.json pattern; no backend to call                                                                       |
| Pagination at 25 rows keeps the table scannable without virtual scroll         | 500 vehicles filtered in memory; paginator resets on filter change                                                         |
| Routine `gps_ping` events are noise in the drawer                              | Last-5 shows harsh_brake, geofence, ignition — the exception signals                                                       |
| Angular Material / third-party UI libs are not in package.json                 | Kept in-tree to avoid adding dependencies not agreed on                                                                    |

**Questions I would ask before a real ship:**

- Is account name the right primary search token, or do operators search by driver/user name?
- Should the drawer persist across navigation (deep-link to a vehicle)?
- What's the SLA on "last seen" staleness — should stale pings be called out visually?
- Is CSV export the only needed format, or do operators need PDF / XLSX?
- For map v2: Mapbox vs Google vs Leaflet/OSM — and do we need clustering?

---

## Target User

**Primary:** Fleet operations manager, monitoring a pool of 200–500
vehicles across multiple accounts from a desktop browser. Typical task:
"Find all active vehicles in maintenance this week and export them for
the weekly report." Secondary task: spot-check a vehicle someone called
about and see whether it had recent harsh braking or geofence events.

---

## Success Metrics

| Metric                                | Target                                      | How to measure                     |
| ------------------------------------- | ------------------------------------------- | ---------------------------------- |
| Time-to-locate a specific vehicle     | < 5 s from screen open                      | User study / session replay        |
| Zero misfires when filtering          | No false-negatives on plate/make/VIN search | Covered by automated tests         |
| Export works end-to-end               | CSV downloads with correct row count        | Manual QA + `buildCsvContent` test |
| Operational events visible on inspect | Non-routine events shown in drawer          | Manual QA + unit tests             |
| No regression on existing smoke test  | App compiles, specs pass                    | CI                                 |

---

## Scope (this slice)

**In:**

- Multi-field search (plate, make, model, VIN, account name)
- Sortable columns with togglable direction (plate, vehicle, year, status, last seen)
- Status-count summary bar with one-click filter
- 25-row pagination with reset on filter change
- Detail drawer (VIN, device, account, coordinates, Google Maps link)
- Last 5 **non-routine** operational events in drawer (excludes `gps_ping`)
- Client-side CSV export of filtered results
- Loading skeleton + error banner
- Esc closes drawer; events load failure does not block fleet list

**Out (deferred):**

- Embedded fleet map view (list/map toggle)
- Full event timeline with filters
- Server-side export
- Column visibility toggles
- Date-range filter on "last seen"
- Account dropdown (search covers account name)

---

## Trade-offs

| Decision                                                                | Why                                                                         | Cost                                                           |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `computed()` signal for `filteredVehicles` instead of a template method | Eliminates double-invocation per change-detection cycle; result is memoised | Slightly less familiar to Angular 12-era developers            |
| Events indexed once in a `Map<vehicle_id, …>` on load                   | O(1) drawer lookups; 3,498 events is fine in memory for static JSON         | Full dataset loaded up front — not ideal at millions of events |
| Skip `gps_ping` in drawer                                               | 49% of events are routine pings; hiding them surfaces exceptions            | Operators can't see ping history without v2 timeline           |
| Map deferred; deep-link only                                            | Zero tile-provider risk; bounded slice                                      | No fleet-wide spatial browse in v1                             |
| Signal-seeded unit tests (not full HTTP flow in component)              | Vitest environment has no zone.js; `fakeAsync`/`tick` breaks                | HTTP GET covered by service-level tests                        |
