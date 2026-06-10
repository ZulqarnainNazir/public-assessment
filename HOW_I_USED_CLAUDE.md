# How I Used Claude

**Role:** Pair programmer, scope reviewer, and documentation drafter —
not a code generator I accepted blindly.

---

## What Claude helped with

1. **Data reconnaissance.** Analysed the six JSON datasets for shape,
   status distribution, event types, and edge cases (null locations,
   whitespace addresses, permission duplicates).

2. **Problem framing.** Mapped "slow to reason about" support feedback
   to concrete code defects: narrow search, no sorting, no row action,
   invisible events.

3. **Scope calibration.** Reviewed the assessment rubric and recommended
   shipping a bounded slice (list improvements + events in drawer)
   rather than building the full workflow screen (embedded map + full
   timeline). That judgment call shaped the final plan.

4. **Computed signal pattern.** Replaced template-called
   `getFilteredVehicles()` with `computed()` for memoised filtering.

5. **Event indexing design.** Proposed `Map<vehicle_id, events[]>` built
   once on load, filtering out routine `gps_ping` for the drawer.

6. **Test scaffolding.** Drafted describe blocks; flagged Vitest +
   no-zone `fakeAsync` incompatibility; suggested signal-seeding approach.

7. **Documentation.** Drafted mini brief, QA checklist, README, and
   this note; I reviewed and corrected inaccuracies (test counts,
   pagination scope, null-sort behaviour).

---

## What I verified manually

- `npm test`, `npm run build`, `npm run lint` locally
- Dev-server walkthrough of every QA checklist row
- CSV download: filename, header, quote escaping
- Keyboard: Tab, Enter, Space (no scroll), Esc
- Google Maps deep-link for a vehicle with coordinates
- Drawer events for a vehicle with harsh_brake / geofence data

---

## One thing I rejected

Claude initially suggested sorting nulls **last** in ascending "Last
Seen" order. The implementation compares `''` for null timestamps, so
nulls sort **first** in ascending. I documented the real behaviour and
added a test matching it rather than adding a special-case comparator.

---

## One thing I corrected

Claude's first `TitleCasePipe` draft capitalised before splitting on
underscores, producing `In_Maintenance`. Fixed to split first, then
capitalise each word.

---

## Scope decision I made with Claude's input

**Built:** list improvements, drawer, events (last 5 non-routine),
export, pagination, docs, tests.

**Deferred:** embedded map view, full event timeline, account dropdown.
Rationale documented in README and mini brief for the Loom walkthrough.
