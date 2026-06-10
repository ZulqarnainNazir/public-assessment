# Self-QA Checklist

Walked through manually in dev server (`npm start`) before submission.
Automated test coverage noted where it applies.

---

## Happy Paths

| #   | Scenario                           | Expected                                                  | Status | Test?                         |
| --- | ---------------------------------- | --------------------------------------------------------- | ------ | ----------------------------- |
| H1  | App loads fresh                    | Skeleton → 500 vehicles → status bar counts               | ✅     | Partial (signal seeding)      |
| H2  | Type "ford" in search              | Ford vehicles only                                        | ✅     | ✅ `filters by make`          |
| H3  | Type partial plate "zzz"           | Matches `ZZZ000`                                          | ✅     | ✅ `filters by plate`         |
| H4  | Type account name "acme"           | Acme Corp vehicles only                                   | ✅     | ✅ `filters by account name`  |
| H5  | Click "Parked" pill                | Table filters to parked                                   | ✅     | ✅ `filters by status`        |
| H6  | Click "Year" header                | Ascending sort, ↑ icon                                    | ✅     | ✅ sort tests                 |
| H7  | Click "Year" again                 | Descending sort, ↓ icon                                   | ✅     | ✅ `toggles direction`        |
| H8  | Click a row                        | Drawer with plate, VIN, device, account, events, location | ✅     | ✅ drawer + events tests      |
| H9  | Click ✕ or press Esc               | Drawer closes                                             | ✅     | ✅ `closeDrawer` + `onEscape` |
| H10 | Export CSV                         | Download triggers; "✓ N exported" feedback                | ✅     | ✅ export + `buildCsvContent` |
| H11 | Filter then export                 | CSV row count matches filtered count                      | ✅     | ✅ `buildCsvContent`          |
| H12 | Clear search with ✕                | Query resets; full list returns                           | ✅     | Manual                        |
| H13 | Page 2 of results                  | Shows rows 26–50                                          | ✅     | ✅ pagination slice tests     |
| H14 | Open drawer on vehicle with events | Last 5 non-routine events listed                          | ✅     | ✅ operational events tests   |

---

## Edge Cases

| #   | Scenario                           | Expected                                            | Status | Test?                                                    |
| --- | ---------------------------------- | --------------------------------------------------- | ------ | -------------------------------------------------------- |
| E1  | `last_known_location: null`        | "No location" in table/drawer; empty lat/lng in CSV | ✅     | ✅ null location tests                                   |
| E2  | No vehicles match search           | Empty state + "Clear filters"                       | ✅     | ✅                                                       |
| E3  | Query + status → zero results      | Same empty state                                    | ✅     | ✅ combined filter                                       |
| E4  | Unknown account_id                 | Raw id shown as fallback                            | ✅     | ✅ `falls back to account_id`                            |
| E5  | Unknown VIN in search              | 0 results, no crash                                 | ✅     | ✅                                                       |
| E6  | Export with zero filtered vehicles | Button disabled                                     | ✅     | Manual                                                   |
| E7  | Sort "Last Seen" asc with nulls    | Nulls sort first (empty string)                     | ✅     | ✅ `sorts last_seen ascending with null locations first` |
| E8  | `in_maintenance` badge             | "In Maintenance" via TitleCasePipe                  | ✅     | ✅ pipe spec                                             |
| E9  | Long account name                  | Ellipsis in table cell                              | ✅     | Manual (CSS)                                             |
| E10 | Drawer open + filter               | Row stays selected if still in list                 | ✅     | Manual                                                   |
| E11 | Vehicle with only gps_ping events  | "No operational events" in drawer                   | ✅     | ✅ service + component tests                             |
| E12 | Events JSON fails to load          | Fleet list works; drawer shows unavailable message  | ✅     | Manual + error signal                                    |
| E13 | Filter on page 3                   | Resets to page 1                                    | ✅     | ✅ page reset tests                                      |
| E14 | Make field contains `"`            | CSV escapes as `""`                                 | ✅     | ✅ `buildCsvContent` quote test                          |

---

## Failure Modes

| #   | Scenario                           | Expected                                  | Status          |
| --- | ---------------------------------- | ----------------------------------------- | --------------- |
| F1  | `vehicles.json` 404                | Error banner; no table                    | ✅              |
| F2  | `accounts.json` 404                | Same error banner (forkJoin)              | ✅              |
| F3  | Network offline on fleet load      | Error banner; no crash                    | ✅              |
| F4  | `events.json` fails                | Fleet loads; events unavailable in drawer | ✅              |
| F5  | Blob/URL unavailable (old browser) | Console error; no silent loss             | Acceptable risk |

---

## Accessibility

| #   | Item                                                 | Status |
| --- | ---------------------------------------------------- | ------ |
| A1  | Sort buttons have `aria-label` with direction        | ✅     |
| A2  | Rows: `role="button"`, `tabindex`, `aria-pressed`    | ✅     |
| A3  | Status summary `role="group"`                        | ✅     |
| A4  | Error banner `role="alert"`                          | ✅     |
| A5  | Drawer `role="complementary"`                        | ✅     |
| A6  | Search `aria-label`                                  | ✅     |
| A7  | Enter/Space opens drawer; Space does not scroll page | ✅     |
| A8  | Esc closes drawer                                    | ✅     |
