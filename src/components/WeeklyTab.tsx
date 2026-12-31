import React, { useMemo, useState } from 'react';
import {
  Minus,
  Plus,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import type { ExpenseEntry, TrafficLight, WeeklyScorecard, WheelOfLife } from '../types';
import { WHEEL_META } from '../data/defaults';
import { addDays, formatShortWeekLabel, formatWeekRange, getWeekStartKey } from '../lib/date';
import { WheelOfLifeChart } from './WheelOfLifeChart';
import { ExpenseSummaryCard } from './ExpenseSummaryCard';

interface WeeklyTabProps {
  scorecards: Record<string, WeeklyScorecard>;
  wheelOfLife: WheelOfLife;
  expenses: ExpenseEntry[];
  onUpdateScorecard: (weekKey: string, patch: Partial<WeeklyScorecard>) => void;
  onUpdateWheel: (key: keyof WheelOfLife, value: number) => void;
  onDeleteExpense: (id: string) => void;
}

const LIGHT_OPTS: Array<{
  id: TrafficLight;
  label: string;
  color: string;
  bg: string;
}> = [
  { id: 'green', label: 'On track', color: 'var(--accent-success)', bg: 'var(--accent-success-bg)' },
  { id: 'yellow', label: 'Has plan', color: 'var(--accent-warn)', bg: 'var(--accent-warn-bg)' },
  { id: 'red', label: 'Needs plan', color: 'var(--accent-danger)', bg: 'var(--accent-danger-bg)' },
];

export const WeeklyTab: React.FC<WeeklyTabProps> = ({
  scorecards,
  wheelOfLife,
  expenses,
  onUpdateScorecard,
  onUpdateWheel,
  onDeleteExpense,
}) => {
  const currentWeekKey = getWeekStartKey();
  const [selectedWeekKey, setSelectedWeekKey] = useState(currentWeekKey);
  const [copied, setCopied] = useState(false);
  const [wheelOpen, setWheelOpen] = useState(false);

  const card: WeeklyScorecard = scorecards[selectedWeekKey] ?? {
    weekKey: selectedWeekKey,
    label: formatWeekRange(selectedWeekKey),
    workouts: 0,
    codingSessions: 0,
    sleepReadingNights: 0,
    connectionDone: false,
    financeCheckDone: false,
    headspace: 7,
    reflection: '',
    trafficLight: 'green',
    wins: ['', ''],
    improve: '',
    topPriorities: ['', '', ''],
    updatedAt: new Date().toISOString(),
  };

  const wins: [string, string] = card.wins ?? ['', ''];
  const topPriorities: [string, string, string] = card.topPriorities ?? ['', '', ''];
  const trafficLight: TrafficLight = card.trafficLight ?? 'green';

  const history = useMemo(() => {
    const entries = Object.values(scorecards).sort((a, b) => a.weekKey.localeCompare(b.weekKey));
    return entries.slice(-8);
  }, [scorecards]);

  const lowestAreas = useMemo(() => {
    return [...WHEEL_META]
      .map((m) => ({ ...m, score: wheelOfLife[m.key] ?? 0 }))
      .sort((a, b) => a.score - b.score)
      .slice(0, 3);
  }, [wheelOfLife]);

  const computeScore = (sc: WeeklyScorecard) => {
    const pts =
      (sc.workouts / 5) * 25 +
      (sc.codingSessions / 4) * 25 +
      (sc.sleepReadingNights / 7) * 20 +
      (sc.connectionDone ? 15 : 0) +
      (sc.financeCheckDone ? 15 : 0);
    return Math.round(pts);
  };

  const weekScore = computeScore(card);

  const handleStep = (
    field: 'workouts' | 'codingSessions' | 'sleepReadingNights',
    delta: number,
    max: number,
  ) => {
    const next = Math.max(0, Math.min(max, card[field] + delta));
    onUpdateScorecard(selectedWeekKey, { [field]: next });
  };

  const handleCopySummary = async () => {
    const winsClean = wins.filter((w) => w.trim());
    const priosClean = topPriorities.filter((p) => p.trim());
    const lowStr = lowestAreas.map((a) => `${a.label} (${a.score})`).join(', ');

    const lines = [
      `Cadence · ${card.label} — ${weekScore}% (${trafficLight})`,
      `Workouts ${card.workouts}/5 · Study ${card.codingSessions}/4 · Sleep/Read ${card.sleepReadingNights}/7`,
      `Connection: ${card.connectionDone ? 'Yes' : 'No'} · Finance & SIP: ${card.financeCheckDone ? 'Yes' : 'No'} · Mood & clarity ${card.headspace}/10`,
      winsClean.length ? `Wins: ${winsClean.join(' · ')}` : '',
      card.improve?.trim() ? `Improve: ${card.improve.trim()}` : '',
      priosClean.length ? `Next week: ${priosClean.join(' / ')}` : '',
      `Wheel focus: ${lowStr}`,
      card.reflection.trim() ? `"${card.reflection.trim()}"` : '',
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
    } catch {
      const ta = document.createElement('textarea');
      ta.value = lines.join('\n');
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="animate-view space-y-6">
      <header className="flex items-end justify-between gap-4 pt-1">
        <div>
          <p className="journal-date">Sunday 8 PM reflection</p>
          <h1 className="large-title mt-1">Weekly Review</h1>
        </div>
        <div className="pb-1 text-right">
          <p className="tabular text-[20px] font-semibold leading-none">{weekScore}%</p>
          <p className="mt-1 text-[10.5px] text-[var(--bg-text-muted)]">score</p>
        </div>
      </header>

      {/* Week Switcher */}
      <div className="flex items-center justify-between px-0.5">
        <button
          type="button"
          onClick={() => setSelectedWeekKey((k) => addDays(k, -7))}
          aria-label="Previous week"
          className="paper-btn-secondary spring-tap flex h-8 w-8 items-center justify-center rounded-full"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
        </button>

        <p className="section-title">{formatWeekRange(selectedWeekKey)}</p>

        <button
          type="button"
          onClick={() => setSelectedWeekKey((k) => addDays(k, 7))}
          disabled={selectedWeekKey >= currentWeekKey}
          aria-label="Next week"
          className="paper-btn-secondary spring-tap flex h-8 w-8 items-center justify-center rounded-full disabled:opacity-35"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>

      {/* Scorecard Ledger */}
      <section className="paper-card rounded-2xl p-5">
        <div className="space-y-2.5 pb-4">
          <h2 className="eyebrow">Quest status</h2>
          <div className="flex items-center gap-1.5">
            {LIGHT_OPTS.map((opt) => {
              const active = trafficLight === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateScorecard(selectedWeekKey, { trafficLight: opt.id })}
                  className="spring-tap flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11.5px] font-medium"
                  style={{
                    backgroundColor: active ? opt.bg : 'var(--surface-subtle)',
                    color: active ? opt.color : 'var(--bg-text-muted)',
                  }}
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: opt.color }} />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="ledger-rule divide-y divide-[var(--border-subtle)]">
          {[
            { key: 'workouts' as const, label: 'Workouts', max: 5 },
            { key: 'codingSessions' as const, label: 'No-AI study blocks', max: 4 },
            { key: 'sleepReadingNights' as const, label: 'Sleep & reading nights', max: 7 },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between py-3.5">
              <span className="text-[14px] font-medium">{item.label}</span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleStep(item.key, -1, item.max)}
                  aria-label={`Decrease ${item.label}`}
                  className="paper-btn-secondary spring-tap flex h-7 w-7 items-center justify-center rounded-full"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span key={card[item.key]} className="m3-num-pop tabular min-w-[36px] text-center text-[14.5px] font-semibold">
                  {card[item.key]}
                  <span className="text-[11px] font-normal text-[var(--bg-text-muted)]">
                    /{item.max}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => handleStep(item.key, 1, item.max)}
                  aria-label={`Increase ${item.label}`}
                  className="paper-btn-primary spring-tap flex h-7 w-7 items-center justify-center rounded-full"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}

          {[
            { key: 'connectionDone' as const, label: 'Family calls & 1 chat', val: card.connectionDone },
            { key: 'financeCheckDone' as const, label: 'Finance & SIP check', val: card.financeCheckDone },
          ].map((toggle) => (
            <div key={toggle.key} className="flex items-center justify-between py-3.5">
              <span className="text-[14px] font-medium">{toggle.label}</span>
              <button
                type="button"
                aria-pressed={toggle.val}
                onClick={() => onUpdateScorecard(selectedWeekKey, { [toggle.key]: !toggle.val })}
                className="spring-tap rounded-full px-3 py-1 text-[11.5px] font-medium"
                style={{
                  backgroundColor: toggle.val ? 'var(--accent-success-bg)' : 'var(--surface-subtle)',
                  color: toggle.val ? 'var(--accent-success-text)' : 'var(--bg-text-muted)',
                }}
              >
                {toggle.val ? 'Done' : 'Not yet'}
              </button>
            </div>
          ))}

          <div className="py-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <label htmlFor="headspace-slider" className="text-[14px] font-medium">
                  Mood & mental clarity
                </label>
                <p className="mt-0.5 text-[11.5px] text-[var(--bg-text-muted)]">
                  How calm and focused did you feel this week?
                </p>
              </div>
              <span className="tabular shrink-0 text-right text-[14.5px] font-semibold">
                {card.headspace}
                <span className="text-[11px] font-normal text-[var(--bg-text-muted)]">/10</span>
                <span className="block text-[10.5px] font-medium text-[var(--accent-primary)]">
                  {card.headspace <= 3
                    ? 'Drained'
                    : card.headspace <= 5
                      ? 'Foggy'
                      : card.headspace <= 7
                        ? 'Steady'
                        : card.headspace <= 9
                          ? 'Clear'
                          : 'Locked in'}
                </span>
              </span>
            </div>
            <input
              id="headspace-slider"
              type="range"
              min={1}
              max={10}
              value={card.headspace}
              onChange={(e) =>
                onUpdateScorecard(selectedWeekKey, { headspace: Number(e.target.value) })
              }
              className="paper-slider mt-3 w-full"
            />
            <div className="mt-1.5 flex justify-between text-[10.5px] text-[var(--bg-text-muted)]">
              <span>1 · Overwhelmed</span>
              <span>5 · Steady</span>
              <span>10 · Clear & calm</span>
            </div>
          </div>
        </div>
      </section>

      {/* Journal Reflection (2:1 Wins + Top 3) */}
      <section className="paper-card space-y-4 rounded-2xl p-5">
        <h2 className="section-title">Journal notes</h2>

        <div className="space-y-2">
          <p className="eyebrow">2 wins · 1 tighten</p>
          <input
            type="text"
            value={wins[0]}
            onChange={(e) =>
              onUpdateScorecard(selectedWeekKey, { wins: [e.target.value, wins[1]] })
            }
            placeholder="Win one…"
            className="paper-input w-full rounded-xl px-3.5 py-2.5 text-[14px]"
          />
          <input
            type="text"
            value={wins[1]}
            onChange={(e) =>
              onUpdateScorecard(selectedWeekKey, { wins: [wins[0], e.target.value] })
            }
            placeholder="Win two…"
            className="paper-input w-full rounded-xl px-3.5 py-2.5 text-[14px]"
          />
          <input
            type="text"
            value={card.improve ?? ''}
            onChange={(e) => onUpdateScorecard(selectedWeekKey, { improve: e.target.value })}
            placeholder="One thing to improve…"
            className="paper-input w-full rounded-xl px-3.5 py-2.5 text-[14px]"
          />
        </div>

        <div className="space-y-2">
          <p className="eyebrow">Top 3 next week</p>
          {[0, 1, 2].map((idx) => (
            <input
              key={idx}
              type="text"
              value={topPriorities[idx]}
              onChange={(e) => {
                const next: [string, string, string] = [...topPriorities];
                next[idx] = e.target.value;
                onUpdateScorecard(selectedWeekKey, { topPriorities: next });
              }}
              placeholder={`${idx + 1}.`}
              className="paper-input w-full rounded-xl px-3.5 py-2.5 text-[14px]"
            />
          ))}
        </div>

        <textarea
          rows={2}
          value={card.reflection}
          onChange={(e) => onUpdateScorecard(selectedWeekKey, { reflection: e.target.value })}
          placeholder="One honest sentence for your future self…"
          className="paper-input w-full resize-none rounded-xl px-3.5 py-3 text-[14px]"
        />

        <button
          type="button"
          onClick={handleCopySummary}
          className="paper-btn-primary spring-tap flex w-full items-center justify-center gap-2 rounded-full py-3 text-[13.5px]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" strokeWidth={2.5} />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" strokeWidth={1.9} />
              Copy summary
            </>
          )}
        </button>
      </section>

      {/* Automated Periodic Spending Summary */}
      <ExpenseSummaryCard
        expenses={expenses}
        weekStartKey={selectedWeekKey}
        onDeleteExpense={onDeleteExpense}
      />

      {/* Wheel of Life */}
      <section className="paper-card overflow-hidden rounded-2xl">
        <button
          type="button"
          onClick={() => setWheelOpen((v) => !v)}
          aria-expanded={wheelOpen}
          className="spring-tap flex w-full items-center justify-between gap-3 p-5 text-left"
        >
          <div>
            <h2 className="section-title">Wheel of Life</h2>
            <p className="mt-0.5 text-[12px] text-[var(--bg-text-muted)]">
              Focus: {lowestAreas.map((a) => a.label).join(' · ')}
            </p>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[var(--bg-text-muted)] transition-transform duration-200 ${
              wheelOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {wheelOpen && (
          <div className="m3-expand ledger-rule space-y-5 px-5 pt-5 pb-5">
            <WheelOfLifeChart wheel={wheelOfLife} />
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {WHEEL_META.map((item) => (
                <div key={item.key}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[var(--bg-text-secondary)]">{item.label}</span>
                    <span className="tabular font-semibold">{wheelOfLife[item.key]}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={wheelOfLife[item.key]}
                    onChange={(e) => onUpdateWheel(item.key, Number(e.target.value))}
                    className="paper-slider mt-1.5 w-full"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Trends */}
      {history.length > 0 && (
        <section className="paper-card rounded-2xl p-5">
          <h2 className="eyebrow">Recent weeks</h2>
          <div className="mt-4 flex h-28 items-end justify-between gap-2">
            {history.map((h) => {
              const sc = computeScore(h);
              const selected = h.weekKey === selectedWeekKey;
              return (
                <button
                  key={h.weekKey}
                  type="button"
                  onClick={() => setSelectedWeekKey(h.weekKey)}
                  className="spring-tap flex flex-1 flex-col items-center gap-1.5"
                >
                  <span className="tabular text-[10px] text-[var(--bg-text-muted)]">{sc}%</span>
                  <div className="flex h-16 w-full max-w-[32px] items-end rounded-t bg-[var(--ring-track)]">
                    <div
                      className="w-full rounded-t transition-all duration-400"
                      style={{
                        height: `${Math.max(sc, 6)}%`,
                        backgroundColor: selected ? 'var(--bg-text)' : 'var(--border-strong)',
                      }}
                    />
                  </div>
                  <span className="tabular truncate text-[9.5px] text-[var(--bg-text-muted)]">
                    {formatShortWeekLabel(h.weekKey)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
