# ActQueue Prototype

Standalone interactive demo for the ZenduIT Product Builder final-round pitch.

## Live demo (GitHub Pages)

**https://zulqarnainnazir.github.io/public-assessment/**

*(After enabling GitHub Pages on the `gh-pages` branch — see Deploy below.)*

## Quick start (local)

```bash
cd actqueue-prototype
npm install
npm run dev              # http://localhost:5173
npm run build            # production bundle in dist/
npm run build:gh-pages   # same as CI — tests GitHub Pages base path
npm run preview:gh-pages # preview at /public-assessment/ path
```

## What it demonstrates

| Screen | Purpose |
|---|---|
| **Overnight funnel** | 247 signals → 8 Action Cards · 118 auto-filtered · 49% GPS |
| **WMCR bar** | Open · Closed (this queue) · Suppressed · live WMCR % |
| **Action Queue** | 8 ranked cards — dark vehicle, maintenance, route deviation, etc. |
| **Card detail** | Why now · suggested action · clustered events · one-click actions |
| **Suppressed** | GPS pings, depot geofence, idle, ignition — 239 total suppressed |
| **Resolved** | 3 pre-seeded + session actions · audit trail |

## Demo starts at

- **8 open** · **0% WMCR** (rises as you close cards from the queue)
- **3 earlier resolutions** in Resolved tab (separate from WMCR denominator)
- **239 suppressed** overnight noise

## Actions

- **Acknowledge** · **Schedule coaching** · **Escalate** · **Snooze 24h** · **Dismiss** (with reason)

## Data

All data is **synthetic**. Not connected to ZenduIT production systems.

## Deploy to GitHub Pages

1. Push to `zee-dev-assessment` (or `main`) on your fork.
2. Repo **Settings → Pages → Source**: deploy from **`gh-pages`** branch, `/ (root)`.
3. GitHub Action `.github/workflows/deploy-actqueue.yml` builds and publishes on push.
4. Live URL: `https://<github-username>.github.io/public-assessment/`

## Loom demo flow (~90 sec)

1. Stats bar: **247 overnight → 8 Action Cards**
2. WMCR bar: **8 open · 0%** → click **TRK-047** → **Schedule coaching**
3. WMCR updates (e.g. **13%** with 7 open)
4. **Suppressed** tab → 239 breakdown
5. **Resolved** tab → audit trail
