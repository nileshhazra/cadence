import React, { useEffect } from 'react';
import { X, Calendar, Award, CheckCircle2, AlertCircle } from 'lucide-react';
import type { StreakDetails } from '../lib/date';
import { parseDateKey } from '../lib/date';

interface StreakSheetProps {
  open: boolean;
  details: StreakDetails;
  onClose: () => void;
}

function formatShortDate(key: string): string {
  return parseDateKey(key).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const StreakSheet: React.FC<StreakSheetProps> = ({ open, details, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Streak details"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close streak details"
        className="m3-scrim absolute inset-0 bg-black/45 backdrop-blur-[2px]"
      />

      <div
        className="m3-sheet relative z-10 w-full max-w-[480px] rounded-t-[28px] border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-3 shadow-2xl"
        style={{ paddingBottom: 'calc(max(env(safe-area-inset-bottom), 14px) + 18px)' }}
      >
        <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--border-strong)]" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Consistency streak</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="tabular text-[36px] font-medium leading-none tracking-tight">
                {details.current}
              </span>
              <span className="text-[15px] text-[var(--bg-text-muted)]">
                day{details.current === 1 ? '' : 's'} running
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="spring-tap flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--bg-text-secondary)]"
          >
            <X className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>

        {/* Status Banner: Active / Broken / Ready to Start */}
        <div
          className="mt-4 flex items-start gap-2.5 rounded-2xl border px-3.5 py-3"
          style={{
            backgroundColor: details.broken
              ? 'var(--accent-danger-bg)'
              : details.current > 0
                ? 'var(--accent-success-bg)'
                : 'var(--surface-subtle)',
            borderColor: details.broken
              ? 'var(--accent-danger-border)'
              : details.current > 0
                ? 'var(--accent-success-border)'
                : 'transparent',
          }}
        >
          {details.broken ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-danger)]" />
          ) : (
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{
                color: details.current > 0 ? 'var(--accent-success)' : 'var(--bg-text-muted)',
              }}
            />
          )}
          <p
            className="text-[13px] leading-snug"
            style={{
              color: details.broken
                ? 'var(--accent-danger-text)'
                : details.current > 0
                  ? 'var(--accent-success-text)'
                  : 'var(--bg-text-secondary)',
            }}
          >
            {details.broken && details.lastActiveDate
              ? `Streak paused — last active on ${formatShortDate(details.lastActiveDate)}. Complete 1 task today to start fresh.`
              : details.current > 0 && details.startDate
                ? `Unbroken since ${formatShortDate(details.startDate)}. Keep the chain going.`
                : 'Complete any 1 task today to begin your streak.'}
          </p>
        </div>

        {/* Key Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-center">
            <Calendar className="mx-auto h-4 w-4 text-[var(--bg-text-muted)]" strokeWidth={1.8} />
            <p className="tabular mt-1.5 text-[13.5px] font-semibold">
              {details.startDate
                ? parseDateKey(details.startDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })
                : '—'}
            </p>
            <p className="text-[10.5px] text-[var(--bg-text-muted)]">Started</p>
          </div>

          <div className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-center">
            <Award className="mx-auto h-4 w-4 text-[var(--accent-primary)]" strokeWidth={1.8} />
            <p className="tabular mt-1.5 text-[13.5px] font-semibold">{details.longest}d</p>
            <p className="text-[10.5px] text-[var(--bg-text-muted)]">Best run</p>
          </div>

          <div className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-center">
            <CheckCircle2
              className="mx-auto h-4 w-4 text-[var(--accent-success)]"
              strokeWidth={1.8}
            />
            <p className="tabular mt-1.5 text-[13.5px] font-semibold">{details.totalActiveDays}</p>
            <p className="text-[10.5px] text-[var(--bg-text-muted)]">Active days</p>
          </div>
        </div>

        {/* Last 14 Days Visual Strip */}
        <div className="ledger-rule mt-5 pt-4">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Last 14 days</p>
            <span className="text-[10.5px] text-[var(--bg-text-muted)]">Today →</span>
          </div>
          <div className="mt-3 grid grid-cols-14 gap-1">
            {details.last14Days.map((day) => (
              <div key={day.key} className="flex flex-col items-center gap-1.5">
                <span
                  className={`h-6 w-full rounded-md transition-colors ${
                    day.isToday ? 'ring-1.5 ring-[var(--accent-primary)] ring-offset-1 ring-offset-[var(--surface-card)]' : ''
                  }`}
                  style={{
                    backgroundColor: day.active ? 'var(--accent-success)' : 'var(--ring-track)',
                  }}
                  title={`${day.key}${day.active ? ' · Active' : ''}`}
                />
                <span
                  className={`text-[9.5px] ${
                    day.isToday ? 'font-semibold text-[var(--bg-text)]' : 'text-[var(--bg-text-muted)]'
                  }`}
                >
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
