import { useMemo, useState } from 'react';
import {
  ACTION_LABELS,
  DATASET_STATS,
  DISMISS_REASONS,
  getPillStyle,
  INITIAL_CARDS,
  PRE_RESOLVED,
  SUPPRESSED_ITEMS,
} from './data/sampleData';

const PRIORITY_STYLES = {
  P1: 'bg-red-100 text-red-800 border-red-200',
  P2: 'bg-orange-100 text-orange-800 border-orange-200',
  P3: 'bg-blue-100 text-blue-800 border-blue-200',
};

const STATUS_STYLES = {
  active: 'bg-emerald-100 text-emerald-800',
  parked: 'bg-slate-100 text-slate-700',
  in_maintenance: 'bg-amber-100 text-amber-800',
};

const formatTime = () =>
  new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

const formatStatus = (status) => status.replace(/_/g, ' ');

const App = () => {
  const [view, setView] = useState('queue');
  const [queue, setQueue] = useState(INITIAL_CARDS);
  const [selectedId, setSelectedId] = useState(INITIAL_CARDS[0]?.id ?? null);
  const [resolved, setResolved] = useState([]);
  const [showDismissModal, setShowDismissModal] = useState(false);
  const [dismissReason, setDismissReason] = useState(DISMISS_REASONS[0]);

  const allResolved = useMemo(() => [...resolved, ...PRE_RESOLVED], [resolved]);

  const selectedCard = useMemo(
    () => queue.find((c) => c.id === selectedId) ?? null,
    [queue, selectedId],
  );

  /** WMCR = % of surfaced Action Cards closed from today's queue (8 overnight cards). */
  const closedFromQueue = INITIAL_CARDS.length - queue.length;

  const wmcr = useMemo(() => {
    return Math.round((closedFromQueue / INITIAL_CARDS.length) * 100);
  }, [closedFromQueue]);

  const handleResolve = (card, action, reason = null) => {
    setResolved((prev) => [
      { ...card, resolvedAt: formatTime(), action, dismissReason: reason },
      ...prev,
    ]);
    setQueue((prev) => {
      const next = prev.filter((c) => c.id !== card.id);
      if (selectedId === card.id) setSelectedId(next[0]?.id ?? null);
      return next;
    });
    setShowDismissModal(false);
  };

  const handleKeyDown = (event, cardId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setSelectedId(cardId);
    }
  };

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-6 py-4 shadow-sm">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm text-slate-600">
            Zendu<span className="font-semibold text-blue-700">ONE</span>
            {' — '}
            <strong className="text-slate-900">ActQueue</strong>
          </p>
          <h1 className="text-xl font-bold text-slate-900">Manager Exception Desk</h1>
          <p className="text-sm text-slate-500">
            {todayLabel} · Morning queue · {DATASET_STATS.vehicles} vehicles monitored
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-6">
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Overnight signals (24h)', value: DATASET_STATS.totalEvents.toLocaleString() },
            { label: 'Surfaced as Action Cards', value: DATASET_STATS.surfacedCards },
            {
              label: 'Auto-filtered (non-actionable)',
              value: DATASET_STATS.autoFiltered.toLocaleString(),
            },
            { label: 'Routine GPS (never surfaced)', value: `${DATASET_STATS.gpsPingPct}%` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
            >
              <p className="text-xs text-slate-500">{stat.label}</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="text-center">
            <p className="text-xl font-semibold text-slate-900">{queue.length}</p>
            <p className="text-xs text-slate-500">Open</p>
          </div>
          <div className="hidden h-10 w-px bg-slate-200 sm:block" aria-hidden="true" />
          <div className="text-center">
            <p className="text-xl font-semibold text-slate-900">{closedFromQueue}</p>
            <p className="text-xs text-slate-500">Closed (this queue)</p>
          </div>
          <div className="hidden h-10 w-px bg-slate-200 sm:block" aria-hidden="true" />
          <div className="text-center">
            <p className="text-xl font-semibold text-slate-900">
              {DATASET_STATS.suppressedTotal.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500">Suppressed (noise)</p>
          </div>
          <div className="hidden h-10 w-px bg-slate-200 sm:block" aria-hidden="true" />
          <div className="min-w-[160px] flex-1">
            <div className="mb-1 flex justify-between text-xs text-slate-500">
              <span>Weekly close-loop rate (WMCR)</span>
              <span className="font-semibold text-blue-700">{wmcr}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-blue-700 transition-all duration-500"
                style={{ width: `${wmcr}%` }}
              />
            </div>
          </div>
        </div>

        <nav className="mb-4 flex gap-1 border-b border-slate-200" aria-label="Views">
          {[
            ['queue', 'Action queue', queue.length],
            ['suppressed', 'Suppressed noise', DATASET_STATS.suppressedTotal],
            ['resolved', 'Resolved today', allResolved.length],
          ].map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => setView(key)}
              aria-pressed={view === key}
              className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                view === key
                  ? 'border-blue-700 text-blue-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {label}
              <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs">{count}</span>
            </button>
          ))}
        </nav>

        {view === 'queue' && (
          <div className="grid gap-6 lg:grid-cols-5">
            <section className="lg:col-span-2" aria-label="Ranked action queue">
              <p className="mb-3 text-xs text-slate-400">AI proposes · Manager disposes</p>
              <ul className="space-y-2">
                {queue.length === 0 ? (
                  <li className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                    <p className="font-medium text-slate-700">All exceptions handled today</p>
                    <p className="mt-1 text-sm text-slate-500">WMCR {wmcr}% · See Resolved tab</p>
                  </li>
                ) : (
                  queue.map((card, index) => (
                    <li key={card.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(card.id)}
                        onKeyDown={(e) => handleKeyDown(e, card.id)}
                        aria-pressed={selectedId === card.id}
                        className={`w-full rounded-xl border p-3 text-left transition-all ${
                          selectedId === card.id
                            ? 'border-blue-500 bg-blue-50 shadow-md ring-2 ring-blue-200'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${PRIORITY_STYLES[card.priority]}`}
                          >
                            {card.priority}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {card.plate} · {card.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {card.driver} · {card.subtitle}
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {card.pills.map((pill) => (
                                <span
                                  key={pill}
                                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${getPillStyle(pill)}`}
                                >
                                  {pill}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-xs font-bold text-blue-700">{card.score}</p>
                            <p className="text-[10px] text-slate-400">#{index + 1}</p>
                          </div>
                        </div>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </section>

            <section className="lg:col-span-3" aria-label="Action card detail">
              {selectedCard ? (
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-100 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-bold">{selectedCard.plate}</h2>
                          <span
                            className={`rounded border px-2 py-0.5 text-xs font-semibold ${PRIORITY_STYLES[selectedCard.priority]}`}
                          >
                            {selectedCard.priority}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs capitalize ${STATUS_STYLES[selectedCard.status] ?? STATUS_STYLES.active}`}
                          >
                            {formatStatus(selectedCard.status)}
                          </span>
                        </div>
                        <p className="mt-1 font-medium text-slate-800">{selectedCard.title}</p>
                        <p className="text-sm text-slate-500">
                          {selectedCard.driver} · {selectedCard.subtitle}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Exception score</p>
                        <p className="text-3xl font-bold text-blue-700">{selectedCard.score}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5 p-5">
                    <div className="rounded-lg bg-blue-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                        Why now
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-blue-950">
                        {selectedCard.whyNow}
                      </p>
                    </div>

                    <div className="rounded-lg bg-amber-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                        Suggested action
                      </p>
                      <p className="mt-1 text-sm text-amber-950">{selectedCard.suggestedAction}</p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Clustered events ({selectedCard.eventCount} in 24h)
                      </p>
                      <ul className="divide-y divide-slate-100 rounded-lg border border-slate-100">
                        {selectedCard.events.map((event, i) => (
                          <li
                            key={`${event.type}-${i}`}
                            className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                          >
                            <span className="font-medium text-slate-800">{event.label}</span>
                            <span className="hidden truncate text-slate-500 sm:inline">
                              {event.location}
                            </span>
                            <span className="shrink-0 text-slate-400">{event.time}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => handleResolve(selectedCard, 'acknowledge')}
                        className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
                      >
                        Acknowledge
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolve(selectedCard, 'coach')}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100"
                      >
                        Schedule coaching
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolve(selectedCard, 'escalate')}
                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                      >
                        Escalate
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolve(selectedCard, 'snooze')}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Snooze 24h
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowDismissModal(true)}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50"
                      >
                        Dismiss…
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white">
                  <p className="text-slate-500">Select a card from the queue</p>
                </div>
              )}
            </section>
          </div>
        )}

        {view === 'suppressed' && (
          <section aria-label="Suppressed noise">
            <p className="mb-4 text-sm text-slate-500">
              {DATASET_STATS.totalEvents.toLocaleString()} overnight signals →{' '}
              {DATASET_STATS.surfacedCards} Action Cards ·{' '}
              {DATASET_STATS.suppressedTotal.toLocaleString()} suppressed automatically
            </p>
            <ul className="space-y-2">
              {SUPPRESSED_ITEMS.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{item.reason}</p>
                    <p className="text-xs uppercase tracking-wide text-slate-400">{item.type}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                    {item.count.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-lg bg-slate-100 p-4 text-sm text-slate-600">
              Suppression rules are threshold-configurable per fleet vertical. Dismiss reasons feed
              tuning. Routine GPS ({DATASET_STATS.gpsPingPct}% of overnight volume) never surfaces as
              Action Cards.
            </p>
          </section>
        )}

        {view === 'resolved' && (
          <section aria-label="Resolved today">
            <p className="mb-4 text-sm text-slate-500">
              Close-loop audit trail · WMCR {wmcr}% ({closedFromQueue} of {INITIAL_CARDS.length}{' '}
              surfaced cards closed · {allResolved.length} total actions today including earlier
            </p>
            <ul className="space-y-2">
              {allResolved.map((card) => (
                <li
                  key={card.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {card.plate} · {card.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {card.driver} · Resolved at {card.resolvedAt}
                    </p>
                    {card.dismissReason && (
                      <p className="mt-1 text-xs text-slate-500">
                        Reason: {card.dismissReason}
                      </p>
                    )}
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                    {ACTION_LABELS[card.action] ?? card.action}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white px-6 py-3">
        <p className="mx-auto max-w-6xl text-center text-xs text-slate-400">
          ActQueue prototype · Synthetic fleet data only · Not connected to production ZenduIT
          systems
        </p>
      </footer>

      {showDismissModal && selectedCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dismiss-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 id="dismiss-title" className="text-lg font-bold text-slate-900">
              Dismiss exception
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {selectedCard.plate} — reason required for tuning
            </p>
            <fieldset className="mt-4 space-y-2">
              <legend className="sr-only">Dismiss reason</legend>
              {DISMISS_REASONS.map((reason) => (
                <label
                  key={reason}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <input
                    type="radio"
                    name="dismiss-reason"
                    value={reason}
                    checked={dismissReason === reason}
                    onChange={() => setDismissReason(reason)}
                    className="text-blue-700"
                  />
                  <span className="text-sm text-slate-700">{reason}</span>
                </label>
              ))}
            </fieldset>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDismissModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleResolve(selectedCard, 'dismiss', dismissReason)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
              >
                Confirm dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
