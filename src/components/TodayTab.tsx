import React, { useState } from 'react';
import {
  Check,
  Plus,
  Footprints,
  Headphones,
  Trash2,
  ArrowRight,
  RefreshCw,
  ChevronLeft,
  Building2,
  Home,
  Sun,
} from 'lucide-react';
import type { DailyLog, DayType, ExpenseEntry, SleepTier } from '../types';
import { DAY_TYPE_META, DEFAULT_ROUTINES, SLEEP_TIER_INFO } from '../data/defaults';
import { ARTWORKS, PHILOSOPHER_QUOTES, getQuoteOfTheDay } from '../data/quotes';
import {
  formatHeaderDate,
  getTransformationProgress,
} from '../lib/date';
import { ProgressRing } from './ProgressRing';
import { ExpenseQuickCard } from './ExpenseQuickCard';
import type { StreakDetails } from '../lib/date';

interface TodayTabProps {
  log: DailyLog;
  streakDetails: StreakDetails;
  sleepTier: SleepTier;
  missedYesterday: { missed: boolean; message: string };
  expenses: ExpenseEntry[];
  onChangeDayType: (dayType: DayType) => void;
  onToggleRoutine: (id: string) => void;
  onTogglePostTravel: () => void;
  onUpdateManifesto: (mit: string, scheduledInCalendar: boolean) => void;
  onToggleAudioStacked: () => void;
  onAddCustomTask: (title: string, time?: string) => void;
  onToggleCustomTask: (id: string) => void;
  onDeleteCustomTask: (id: string) => void;
  onAddExpense: (entry: Omit<ExpenseEntry, 'id' | 'createdAt'>) => void;
  onDeleteExpense: (id: string) => void;
  onOpenStreak: () => void;
  onOpenSos: () => void;
}

export const TodayTab: React.FC<TodayTabProps> = ({
  log,
  streakDetails,
  sleepTier,
  missedYesterday,
  expenses,
  onChangeDayType,
  onToggleRoutine,
  onTogglePostTravel,
  onUpdateManifesto,
  onToggleAudioStacked,
  onAddCustomTask,
  onToggleCustomTask,
  onDeleteCustomTask,
  onAddExpense,
  onDeleteExpense,
  onOpenStreak,
  onOpenSos,
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [quoteHistory, setQuoteHistory] = useState<number[]>(() => [getQuoteOfTheDay(log.date)]);
  const [historyPos, setHistoryPos] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const quoteIdx = quoteHistory[historyPos] ?? 0;
  const activeQuote = PHILOSOPHER_QUOTES[quoteIdx] ?? PHILOSOPHER_QUOTES[0];
  const activeArt = ARTWORKS[activeQuote.artId] ?? ARTWORKS.athens;
  const canGoPrev = historyPos > 0;

  const handlePrevQuote = () => {
    if (!canGoPrev) return;
    setHistoryPos((pos) => Math.max(0, pos - 1));
  };

  const handleNextQuote = () => {
    setSpinning(true);
    if (historyPos < quoteHistory.length - 1) {
      setHistoryPos((pos) => pos + 1);
    } else {
      // Avoid repeating any of the last 6 paintings or the last 6 quotes
      const recentQuoteIdxs = new Set(quoteHistory.slice(-6));
      const recentArtIds = new Set(
        quoteHistory.slice(-6).map((idx) => PHILOSOPHER_QUOTES[idx]?.artId),
      );
      let pool = PHILOSOPHER_QUOTES.map((q, idx) => ({ idx, artId: q.artId })).filter(
        (item) => !recentQuoteIdxs.has(item.idx) && !recentArtIds.has(item.artId),
      );
      if (pool.length === 0) {
        pool = PHILOSOPHER_QUOTES.map((q, idx) => ({ idx, artId: q.artId })).filter(
          (item) => item.artId !== activeQuote.artId,
        );
      }
      const next =
        pool.length > 0
          ? pool[Math.floor(Math.random() * pool.length)].idx
          : (quoteIdx + 1) % PHILOSOPHER_QUOTES.length;
      setQuoteHistory((prev) => [...prev, next]);
      setHistoryPos((pos) => pos + 1);
    }
    window.setTimeout(() => setSpinning(false), 320);
  };

  const routines = DEFAULT_ROUTINES[log.dayType];
  const journey = getTransformationProgress();
  const manifesto = log.manifesto ?? { mit: '', scheduledInCalendar: false };

  const totalCount = routines.length + log.customTasks.length;
  const completedRoutineCount = routines.filter((r) => log.completedIds.includes(r.id)).length;
  const completedCustomCount = log.customTasks.filter((t) => t.completed).length;
  const doneCount = completedRoutineCount + completedCustomCount;
  const progress = totalCount > 0 ? doneCount / totalCount : 0;
  const pct = Math.round(progress * 100);

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAddCustomTask(trimmed, newTaskTime.trim() || undefined);
    setNewTaskTitle('');
    setNewTaskTime('');
    setShowAddForm(false);
  };

  return (
    <div className="animate-view relative space-y-6">
      {/* Softly blended classical masterpiece fading into the top Dynamic Island & canvas */}
      <div
        className="art-banner-wrap pointer-events-none absolute -right-4 -left-4 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <img
          key={activeArt.id}
          src={activeArt.src}
          alt=""
          className="art-banner-img art-reveal h-full w-full object-cover object-top"
        />
      </div>

      {/* Header with Refreshable Philosopher Quote */}
      <header className="relative z-10 space-y-2.5 pt-1">
        <div className="flex items-center justify-between gap-3">
          <p className="journal-date">{formatHeaderDate(log.date)}</p>
          <button
            type="button"
            onClick={onOpenStreak}
            aria-label={`${streakDetails.current} day streak — tap for history`}
            className="paper-card spring-tap flex items-center gap-1.5 rounded-full px-3 py-1"
          >
            <span
              className="h-2 w-2 rounded-full transition-colors"
              style={{
                backgroundColor: streakDetails.broken
                  ? 'var(--accent-danger)'
                  : streakDetails.current > 0
                    ? 'var(--accent-success)'
                    : 'var(--border-strong)',
              }}
            />
            <span key={streakDetails.current} className="m3-num-pop tabular text-[13px] font-medium">
              {streakDetails.current}d
            </span>
          </button>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={handleNextQuote}
            className="flex h-[5.25rem] w-full items-center text-left focus:outline-none"
            title="Tap for another quote"
          >
            <h1
              key={`${historyPos}-${quoteIdx}`}
              className="m3-quote-in text-[1.25rem] font-medium leading-[1.3] tracking-[-0.015em] text-[var(--bg-text)]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              “{activeQuote.text}”
            </h1>
          </button>

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 truncate">
              <span className="text-[13px] font-medium text-[var(--bg-text-muted)]">
                — {activeQuote.author}
              </span>
              <span className="ml-1.5 text-[11px] text-[var(--bg-text-muted)] opacity-75">
                · {activeArt.artist}
              </span>
            </div>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={handlePrevQuote}
                disabled={!canGoPrev}
                aria-label="Previous quote"
                className="spring-tap inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--bg-text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--bg-text)] disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={handleNextQuote}
                aria-label="New philosopher quote"
                className="spring-tap inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--bg-text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--bg-text)]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                    spinning ? 'rotate-180' : ''
                  }`}
                  strokeWidth={2}
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Subtle Never Miss Twice note */}
      {missedYesterday.missed && (
        <button
          type="button"
          onClick={onOpenSos}
          className="paper-sos spring-tap flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left"
        >
          <p className="text-[13px] leading-snug text-[var(--accent-danger-text)]">
            {missedYesterday.message}
          </p>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent-danger)]" strokeWidth={1.8} />
        </button>
      )}

      {/* Minimal Progress Summary */}
      <section className="paper-card relative z-10 rounded-2xl p-5">
        <div className="flex items-center gap-5">
          <ProgressRing
            progress={progress}
            size={86}
            strokeWidth={7}
            color={pct === 100 ? 'var(--accent-success)' : 'var(--accent-primary)'}
          >
            <span key={pct} className="m3-num-pop tabular text-[19px] font-medium tracking-tight">
              {pct}%
            </span>
          </ProgressRing>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <p className="eyebrow">
                Q1 · Day {journey.quarterDay} of {journey.quarterTotal}
              </p>
              <p className="section-title mt-0.5">
                {pct === 100
                  ? 'All done today.'
                  : `${doneCount} of ${totalCount} done`}
              </p>
            </div>
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-[var(--ring-track)]">
              <div
                className="h-full transition-all duration-500"
                style={{
                  width: `${Math.max(journey.quarterPercent, 3)}%`,
                  backgroundColor: 'var(--accent-primary)',
                }}
              />
            </div>
            <p className="tabular text-[11.5px] text-[var(--bg-text-muted)]">
              {journey.quarterDaysLeft} days left in this quarter
            </p>
          </div>
        </div>

        {/* Quiet Inline Toggles */}
        <div className="ledger-rule mt-5 grid grid-cols-2 gap-2.5 pt-4">
          <button
            type="button"
            onClick={onTogglePostTravel}
            aria-pressed={log.postTravelMode}
            className="spring-tap flex h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[12px] font-medium"
            style={{
              backgroundColor: log.postTravelMode ? 'var(--accent-success-bg)' : 'transparent',
              borderColor: log.postTravelMode
                ? 'var(--accent-success-border)'
                : 'var(--border-subtle)',
              color: log.postTravelMode
                ? 'var(--accent-success-text)'
                : 'var(--bg-text-secondary)',
            }}
          >
            <Footprints className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            <span>{log.postTravelMode ? 'Re-entry on' : '20m Re-entry'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAudioStacked}
            aria-pressed={Boolean(log.audioStacked)}
            className="spring-tap flex h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[12px] font-medium"
            style={{
              backgroundColor: log.audioStacked ? 'var(--accent-blue-bg)' : 'transparent',
              borderColor: log.audioStacked
                ? 'var(--accent-blue-border)'
                : 'var(--border-subtle)',
              color: log.audioStacked
                ? 'var(--accent-blue-text)'
                : 'var(--bg-text-secondary)',
            }}
          >
            <Headphones className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span>{log.audioStacked ? 'Listened · 20m' : 'Listen · 20m'}</span>
          </button>
        </div>
      </section>

      {/* Today's Main Focus */}
      <section className="space-y-2.5 px-0.5">
        <h2 className="eyebrow">Today&apos;s main focus</h2>
        <input
          type="text"
          value={manifesto.mit}
          onChange={(e) => onUpdateManifesto(e.target.value, false)}
          placeholder="What single thing makes today count?"
          className="paper-input w-full rounded-xl px-4 py-3 text-[14.5px]"
        />
      </section>

      {/* Sliding Day Type Switcher */}
      <div
        role="tablist"
        aria-label="Day type"
        className="relative grid grid-cols-3 rounded-full p-1"
        style={{ backgroundColor: 'var(--surface-seg)' }}
      >
        {/* Sliding active capsule */}
        <span
          aria-hidden="true"
          className="m3-seg-thumb pointer-events-none absolute top-1 bottom-1 left-1 rounded-full"
          style={{
            width: 'calc((100% - 8px) / 3)',
            backgroundColor: 'var(--surface-seg-active)',
            transform: `translateX(${(['office', 'wfh', 'weekend'].indexOf(log.dayType)) * 100}%)`,
          }}
        />
        {(['office', 'wfh', 'weekend'] as DayType[]).map((type) => {
          const active = log.dayType === type;
          const Icon = type === 'office' ? Building2 : type === 'wfh' ? Home : Sun;
          return (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeDayType(type)}
              className="relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-[12.5px] font-medium transition-colors duration-200"
              style={{
                color: active ? 'var(--surface-seg-active-text)' : 'var(--bg-text-secondary)',
              }}
            >
              <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'm3-icon-pop' : ''}`} strokeWidth={active ? 2.1 : 1.75} />
              <span>{DAY_TYPE_META[type].short}</span>
            </button>
          );
        })}
      </div>

      {/* Ruled Notebook Rhythm List */}
      <section aria-label="Daily routine">
        <div className="mb-2.5 flex items-center justify-between px-0.5">
          <h3 className="eyebrow">Daily rhythm</h3>
          <span className="tabular text-[11px] text-[var(--bg-text-muted)]">
            {DAY_TYPE_META[log.dayType].schedule}
          </span>
        </div>

        <div key={log.dayType} className="m3-quote-in paper-card overflow-hidden rounded-2xl">
          {routines.map((item, idx) => {
            const done = log.completedIds.includes(item.id);
            const title = log.postTravelMode && item.reentryTitle ? item.reentryTitle : item.title;
            const subtitle =
              item.icon === 'moon'
                ? SLEEP_TIER_INFO[sleepTier].rule
                : log.postTravelMode && item.reentrySubtitle
                  ? item.reentrySubtitle
                  : item.subtitle;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleRoutine(item.id)}
                className={`spring-tap flex min-h-[74px] w-full items-center gap-3.5 px-4 text-left ${
                  idx === 0
                    ? 'pt-4.5 pb-3.5'
                    : idx === routines.length - 1
                      ? 'ledger-rule pt-3.5 pb-4.5'
                      : 'ledger-rule py-3.5'
                }`}
              >
                <span
                  key={done ? 'done' : 'todo'}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                    done ? 'm3-check-pop' : ''
                  }`}
                  style={{
                    backgroundColor: done ? 'var(--accent-success)' : 'transparent',
                    borderColor: done ? 'var(--accent-success)' : 'var(--border-strong)',
                    color: '#fcfaf4',
                  }}
                >
                  {done && <Check className="h-3 w-3" strokeWidth={2.75} />}
                </span>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[14.5px] font-medium leading-tight ${
                      done ? 'text-[var(--bg-text-muted)] line-through' : ''
                    }`}
                  >
                    {title}
                  </p>
                  {subtitle && (
                    <p className="mt-1 text-[12.5px] leading-snug text-[var(--bg-text-muted)]">
                      {subtitle}
                    </p>
                  )}
                </div>

                <span className="tabular w-[64px] shrink-0 text-right text-[11.5px] font-medium text-[var(--bg-text-muted)]">
                  {item.time}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Extra Quick Tasks for Today */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="eyebrow">Quick tasks</h3>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="spring-tap inline-flex items-center gap-1 text-[12px] font-medium text-[var(--bg-text-secondary)]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            {showAddForm ? 'Close' : 'Add task'}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleSubmitTask} className="paper-card space-y-2.5 rounded-2xl p-4">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Anything else on your mind today?"
              className="paper-input w-full rounded-xl px-3.5 py-2.5 text-[14px]"
              autoFocus
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newTaskTime}
                onChange={(e) => setNewTaskTime(e.target.value)}
                placeholder="When? (optional)"
                className="paper-input flex-1 rounded-xl px-3.5 py-2 text-[13px]"
              />
              <button
                type="submit"
                className="paper-btn-primary spring-tap rounded-xl px-4 py-2 text-[13px]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        {log.customTasks.length > 0 && (
          <div key={log.dayType} className="m3-quote-in paper-card overflow-hidden rounded-2xl">
            {log.customTasks.map((task, idx) => (
              <div
                key={task.id}
                className={`flex items-center gap-3 px-4 py-3.5 ${idx > 0 ? 'ledger-rule' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => onToggleCustomTask(task.id)}
                  className="spring-tap flex flex-1 items-center gap-3 text-left"
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border"
                    style={{
                      backgroundColor: task.completed ? 'var(--accent-success)' : 'transparent',
                      borderColor: task.completed ? 'var(--accent-success)' : 'var(--border-strong)',
                      color: '#fcfaf4',
                    }}
                  >
                    {task.completed && <Check className="h-3 w-3" strokeWidth={2.75} />}
                  </span>
                  <span
                    className={`flex-1 text-[14px] ${
                      task.completed ? 'text-[var(--bg-text-muted)] line-through' : ''
                    }`}
                  >
                    {task.title}
                  </span>
                  {task.time && (
                    <span className="tabular text-[11px] text-[var(--bg-text-muted)]">
                      {task.time}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCustomTask(task.id)}
                  aria-label="Delete note"
                  className="spring-tap p-1 text-[var(--bg-text-muted)] hover:text-[var(--accent-danger)]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Daily Expenses Quick Log */}
      <ExpenseQuickCard
        todayKey={log.date}
        expenses={expenses}
        onAddExpense={onAddExpense}
        onDeleteExpense={onDeleteExpense}
      />
    </div>
  );
};
