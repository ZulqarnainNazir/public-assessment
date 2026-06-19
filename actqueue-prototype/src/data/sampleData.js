/** Synthetic fleet data — see metrics.config.js for top-level numbers. */

import { METRICS, deriveStats } from '../metrics.config.js';

export const buildDatasetStats = (surfacedCardCount) => {
  const stats = deriveStats(surfacedCardCount);
  return {
    ...stats,
    suppressedTotal: stats.totalEvents - surfacedCardCount,
  };
};

/** Non-GPS suppressed breakdown — sums to autoFiltered (118). */
export const SUPPRESSED_ITEMS = [
  {
    id: 'sup_gps',
    reason: 'Routine GPS pings — parked vehicles, no threshold breach',
    count: METRICS.gpsPingCount,
    type: 'gps_ping',
  },
  {
    id: 'sup_geo',
    reason: 'Geofence entry/exit — known depot zones',
    count: 42,
    type: 'geofence',
  },
  {
    id: 'sup_idle',
    reason: 'Idle events under 10 minutes',
    count: 32,
    type: 'idle',
  },
  {
    id: 'sup_ign',
    reason: 'Ignition on/off — shift boundary pattern',
    count: 24,
    type: 'ignition',
  },
  {
    id: 'sup_low',
    reason: 'Low-severity clustered — below action threshold',
    count: 20,
    type: 'cluster',
  },
];

export const INITIAL_CARDS = [
  {
    id: 'card_1',
    priority: 'P1',
    score: 94,
    plate: 'TRK-047',
    driver: 'M. Okafor',
    title: 'Repeat harsh braking — 3rd event in 72h',
    subtitle: 'Active route · Highway 401 corridor',
    account: 'Regional cold-chain fleet',
    status: 'active',
    time: '06:42 AM',
    eventCount: 4,
    pills: ['harsh_brake ×3', 'geofence_exit', 'repeat pattern'],
    whyNow:
      'Three harsh braking events in 72 hours on the same corridor suggests a pattern, not a one-off. Vehicle is active on a live route. Recommend coaching review before next shift.',
    suggestedAction: 'Schedule coaching — verify corridor conditions with dispatcher first',
    events: [
      { type: 'harsh_brake', label: 'Harsh brake', location: 'Hwy 401 @ Mississauga Rd', time: '06:42 AM' },
      { type: 'harsh_brake', label: 'Harsh brake', location: 'Hwy 401 @ Dixie Rd', time: '05:18 AM (yesterday)' },
      { type: 'harsh_brake', label: 'Harsh brake', location: 'Hwy 401 @ Hurontario', time: '04:55 AM (2d ago)' },
      { type: 'geofence_exit', label: 'Geofence exit', location: 'Depot A — early departure', time: '05:58 AM' },
    ],
  },
  {
    id: 'card_2',
    priority: 'P1',
    score: 91,
    plate: 'VAN-112',
    driver: 'Unknown',
    title: 'Dark vehicle — no GPS signal for 6h',
    subtitle: 'Last seen Depot B · Status active',
    account: 'Regional cold-chain fleet',
    status: 'active',
    time: '01:14 AM',
    eventCount: 2,
    pills: ['dark vehicle', 'ignition_on', 'driver unknown'],
    whyNow:
      'Ignition is on but no GPS ping in 6 hours. Driver mapping unavailable. Could indicate device fault, tampering, or vehicle off designated route.',
    suggestedAction: 'Escalate — contact driver and verify device connectivity',
    events: [
      { type: 'ignition_on', label: 'Ignition on', location: 'Depot B', time: '01:14 AM' },
      { type: 'gps_loss', label: 'GPS signal lost', location: 'Last known — Depot B', time: '01:14 AM' },
    ],
  },
  {
    id: 'card_3',
    priority: 'P1',
    score: 88,
    plate: 'TRK-089',
    driver: 'S. Patel',
    title: 'Geofence violation + maintenance overdue',
    subtitle: 'Active route · Service 312 km overdue',
    account: 'Regional delivery fleet',
    status: 'active',
    time: '07:01 AM',
    eventCount: 2,
    pills: ['geofence_exit', 'maintenance overdue', 'liability risk'],
    whyNow:
      'Unauthorized geofence exit on a customer delivery zone, compounded by overdue maintenance. Operating over-limit increases incident and insurance liability.',
    suggestedAction: 'Escalate — pull from route until maintenance cleared',
    events: [
      { type: 'geofence_exit', label: 'Geofence exit', location: 'Customer zone — unauthorized', time: '07:01 AM' },
      { type: 'maintenance_due', label: 'Maintenance overdue', location: 'Service overdue by 312 km', time: 'Flagged 3 days ago' },
    ],
  },
  {
    id: 'card_4',
    priority: 'P2',
    score: 76,
    plate: 'TRK-023',
    driver: 'R. Singh',
    title: 'Route deviation — 14 km off planned path',
    subtitle: 'Active route · ETA impact +31 min',
    account: 'Regional delivery fleet',
    status: 'active',
    time: '07:15 AM',
    eventCount: 2,
    pills: ['route_deviation', 'ETA +31 min'],
    whyNow:
      'Vehicle deviated significantly from planned route. ETA pushed by 31 minutes. Verify with dispatcher — legitimate traffic reroute or unauthorized stop.',
    suggestedAction: 'Acknowledge — confirm with dispatcher before coaching',
    events: [
      { type: 'geofence_exit', label: 'Route corridor exit', location: 'Planned route corridor', time: '07:15 AM' },
      { type: 'route_deviation', label: 'Route deviation', location: '14.2 km off planned path', time: '07:15 AM' },
    ],
  },
  {
    id: 'card_5',
    priority: 'P2',
    score: 68,
    plate: 'VAN-078',
    driver: 'T. Mensah',
    title: 'Harsh acceleration — 2 events this shift',
    subtitle: 'Active route · Downtown core',
    account: 'Urban courier fleet',
    status: 'active',
    time: '06:28 AM',
    eventCount: 2,
    pills: ['harsh_accel ×2', 'urban zone'],
    whyNow:
      'Two harsh acceleration events in 17 minutes in dense urban area. No prior history this week. Likely situational but worth flagging for driver awareness.',
    suggestedAction: 'Schedule coaching — urban driving awareness',
    events: [
      { type: 'harsh_accel', label: 'Harsh acceleration', location: 'King St W @ Bay', time: '06:28 AM' },
      { type: 'harsh_accel', label: 'Harsh acceleration', location: 'Front St @ Yonge', time: '06:11 AM' },
    ],
  },
  {
    id: 'card_6',
    priority: 'P2',
    score: 72,
    plate: 'TRK-156',
    driver: 'D. Chen',
    title: 'Speeding — school zone',
    subtitle: 'Active route · Residential area',
    account: 'Regional delivery fleet',
    status: 'active',
    time: '07:22 AM',
    eventCount: 1,
    pills: ['speeding', 'school zone', 'mandatory flag'],
    whyNow:
      'Speeding in a designated school zone — 18 km/h over limit. High liability regardless of time. Document and flag for mandatory coaching per policy.',
    suggestedAction: 'Schedule coaching — mandatory per fleet policy',
    events: [
      { type: 'speeding', label: 'Speeding event', location: 'Wilson Ave school zone', time: '07:22 AM' },
    ],
  },
  {
    id: 'card_7',
    priority: 'P3',
    score: 42,
    plate: 'TRK-031',
    driver: 'A. Nwosu',
    title: 'Extended idle — 42 min, engine running',
    subtitle: 'Parked · Customer lot near Depot C',
    account: 'Regional delivery fleet',
    status: 'parked',
    time: '05:50 AM',
    eventCount: 1,
    pills: ['idle 42 min', 'fuel cost'],
    whyNow:
      '42-minute idle with engine running. Not safety-critical but flags fuel waste. Low priority — snooze if known waiting situation.',
    suggestedAction: 'Snooze 24h — likely customer wait time',
    events: [
      { type: 'idle', label: 'Extended idle', location: 'Customer lot — 280 Consumers Rd', time: '05:50 – 06:32 AM' },
    ],
  },
  {
    id: 'card_8',
    priority: 'P3',
    score: 38,
    plate: 'VAN-094',
    driver: 'P. Obi',
    title: 'Seatbelt alert at shift start',
    subtitle: 'Active route · Depot A departure',
    account: 'Urban courier fleet',
    status: 'active',
    time: '06:05 AM',
    eventCount: 1,
    pills: ['seatbelt', 'shift start'],
    whyNow:
      'Seatbelt not detected at ignition on. Single event, no prior pattern. Low priority but log for compliance record.',
    suggestedAction: 'Acknowledge — log for compliance, no escalation needed',
    events: [
      { type: 'seatbelt', label: 'Seatbelt alert', location: 'Depot A — departure', time: '06:05 AM' },
    ],
  },
];

/** Already handled earlier today — seeds WMCR bar for demo realism. */
export const PRE_RESOLVED = [
  {
    id: 'pre_1',
    plate: 'TRK-062',
    driver: 'F. Adeyemi',
    title: 'Harsh braking — single event',
    action: 'acknowledge',
    resolvedAt: '06:15 AM',
  },
  {
    id: 'pre_2',
    plate: 'VAN-041',
    driver: 'B. Kamau',
    title: 'Geofence exit — depot departure timing',
    action: 'dismiss',
    dismissReason: 'Expected behavior — depot maneuver',
    resolvedAt: '07:05 AM',
  },
  {
    id: 'pre_3',
    plate: 'TRK-118',
    driver: 'J. Okafor',
    title: 'Maintenance reminder — 50 km from threshold',
    action: 'coach',
    resolvedAt: '07:30 AM',
  },
];

export const DATASET_STATS = buildDatasetStats(INITIAL_CARDS.length);

export const DISMISS_REASONS = [
  'False positive — road conditions caused event',
  'Expected behavior — depot maneuver',
  'Duplicate of already-handled exception',
  'Driver already coached this week',
  'Other — not actionable today',
];

export const ACTION_LABELS = {
  acknowledge: 'Acknowledged',
  coach: 'Coaching scheduled',
  escalate: 'Escalated',
  snooze: 'Snoozed 24h',
  dismiss: 'Dismissed',
};

export const PILL_STYLES = {
  danger: 'bg-red-100 text-red-800 border-red-200',
  warn: 'bg-amber-100 text-amber-800 border-amber-200',
  info: 'bg-blue-100 text-blue-800 border-blue-200',
  neutral: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const getPillStyle = (pill) => {
  const lower = pill.toLowerCase();
  if (
    lower.includes('brake') ||
    lower.includes('risk') ||
    lower.includes('zone') ||
    lower.includes('dark') ||
    lower.includes('speed') ||
    lower.includes('mandatory')
  ) {
    return PILL_STYLES.danger;
  }
  if (
    lower.includes('deviation') ||
    lower.includes('overdue') ||
    lower.includes('accel') ||
    lower.includes('seat') ||
    lower.includes('eta')
  ) {
    return PILL_STYLES.warn;
  }
  if (lower.includes('idle') || lower.includes('fuel')) {
    return PILL_STYLES.info;
  }
  return PILL_STYLES.neutral;
};
