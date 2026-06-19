/**
 * ═══════════════════════════════════════════════════════════════
 *  EDIT HERE — top stats bar reads ONLY from this file.
 *  After saving: stop dev server (Ctrl+C) → npm run dev → hard refresh
 * ═══════════════════════════════════════════════════════════════
 */

/** Overnight window · 500 vehicles · synthetic sample */
export const METRICS = {
  vehicles: 500,
  totalEvents: 247,
  gpsPingCount: 121,
};

/** Full sample dataset (alternative — swap values above if you prefer) */
export const METRICS_FULL_DATASET = {
  vehicles: 500,
  totalEvents: 3498,
  gpsPingCount: 1711,
};

export const deriveStats = (surfacedCardCount) => {
  const { vehicles, totalEvents, gpsPingCount } = METRICS;
  return {
    vehicles,
    totalEvents,
    gpsPingCount,
    gpsPingPct: Math.round((gpsPingCount / totalEvents) * 100),
    surfacedCards: surfacedCardCount,
    autoFiltered: totalEvents - gpsPingCount - surfacedCardCount,
    harshBrake: 150,
    geofenceEvents: 687,
  };
};
