# Trax Fleet Monitor — Stage 2 Submission

Angular 21 assessment submission: a bounded improvement to the fleet
vehicle list so operators can **find**, **inspect**, and **export**
vehicles faster, with lightweight operational-event context in the
detail drawer.

## Quick start

```bash
nvm use          # Node 22 (.nvmrc)
npm install
npm start        # http://localhost:4200
npm test         # 62 Vitest unit tests
npm run build    # production bundle
npm run lint     # Prettier check
```

## What changed (summary)

| Area      | Before (starter)     | After (this slice)                              |
| --------- | -------------------- | ----------------------------------------------- |
| Search    | Plate only           | Plate, make, model, VIN, account name           |
| Table     | Fixed JSON order     | Sortable columns + 25-row pagination            |
| Row click | No action            | Detail drawer with identifiers + location       |
| Events    | Not surfaced         | Last 5 non-routine events per vehicle in drawer |
| Export    | None in UI           | Client-side CSV of filtered results             |
| Status    | Filter dropdown only | Summary pills with counts                       |
| UX        | Immediate render     | Loading skeleton + error banner                 |

## Deliverables

| Document                                             | Purpose                                           |
| ---------------------------------------------------- | ------------------------------------------------- |
| [MINI_BRIEF.md](./MINI_BRIEF.md)                     | Problem statement, assumptions, scope, trade-offs |
| [PR_SUMMARY.md](./PR_SUMMARY.md)                     | PR-style summary, limitations, rollout notes      |
| [SELF_QA_CHECKLIST.md](./SELF_QA_CHECKLIST.md)       | Happy paths, edge cases, validation status        |
| [HOW_I_USED_CLAUDE.md](./HOW_I_USED_CLAUDE.md)       | AI workflow note                                  |
| [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md) | Implementation + submission tracker               |

## Explicit deferrals (v2)

| Item                              | Why deferred                                                                                                                                                                           |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Embedded map view**             | Needs tile-provider decision, marker clustering at 500+ points, and layout work with the drawer. Google Maps deep-link in the drawer covers per-vehicle spatial lookup for this slice. |
| **Full event timeline**           | 3,498 events need their own filter/pagination story. Last-5 operational events in the drawer covers exception monitoring for this slice.                                               |
| **Account dropdown**              | Free-text search already matches account names.                                                                                                                                        |
| **Virtual scroll / date filters** | Out of scope; dataset is 500 static rows.                                                                                                                                              |

## Known limitations

- **Last Seen sort:** null locations sort as empty strings → appear **first** in ascending order.
- **Events load:** failure does not block the fleet list; drawer shows an unavailable message.
- **Export:** synchronous; fine at 500 rows, would need a Web Worker at much larger scale.

## Stack

- Angular 21 (standalone components, signals, `computed()`)
- Vitest for unit tests
- Static JSON under `public/dataset/`

## Original assessment brief

This repo started as the [Zenduit Stage 2 practical build assessment](https://github.com/Zenduit-corp/public-assessment). The brief's north-star context describes a full workflow screen (list + map, exceptions, export). This submission ships a **bounded slice** with clear deferrals — see [MINI_BRIEF.md](./MINI_BRIEF.md).
