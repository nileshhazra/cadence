import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Lock,
  Clock,
  Check,
  Trash2,
} from 'lucide-react';
import type { DriftCheckEntry, PlanLockEntry } from '../types';
import { SOS_PRESETS } from '../data/defaults';
import { formatRemainingCooldown } from '../lib/date';
import { ProgressRing } from './ProgressRing';

interface SosTabProps {
  missedYesterday: { missed: boolean; message: string };
  planLocks: PlanLockEntry[];
  driftLogs: DriftCheckEntry[];
  onLogDriftCheck: (entry: Omit<DriftCheckEntry, 'id' | 'timestamp'>) => void;
  onAddPlanLock: (thought: string) => void;
  onDeletePlanLock: (id: string) => void;
}

export const SosTab: React.FC<SosTabProps> = ({
  missedYesterday,
  planLocks,
  driftLogs,
  onLogDriftCheck,
  onAddPlanLock,
  onDeletePlanLock,
}) => {
  const [plannedRest, setPlannedRest] = useState<boolean | null>(null);
  const [beforeUncomfortable, setBeforeUncomfortable] = useState<boolean | null>(null);
  const [feelLighter, setFeelLighter] = useState<boolean | null>(null);
  const [checkSaved, setCheckSaved] = useState(false);

  const [selectedPresetId, setSelectedPresetId] = useState(SOS_PRESETS[0].id);
  const [totalSeconds, setTotalSeconds] = useState(SOS_PRESETS[0].minutes * 60);
  const [remainingSeconds, setRemainingSeconds] = useState(SOS_PRESETS[0].minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  const [showLockForm, setShowLockForm] = useState(false);
  const [excuseText, setExcuseText] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setTimerFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const allAnswered = plannedRest !== null && beforeUncomfortable !== null && feelLighter !== null;
  const verdict: 'rest' | 'avoidance' | null = allAnswered
    ? plannedRest === true && beforeUncomfortable === false && feelLighter === true
      ? 'rest'
      : 'avoidance'
    : null;

  const handleSelectAnswer = (
    field: 'planned' | 'uncomfortable' | 'lighter',
    value: boolean,
  ) => {
    setCheckSaved(false);
    if (field === 'planned') setPlannedRest(value);
    if (field === 'uncomfortable') setBeforeUncomfortable(value);
    if (field === 'lighter') setFeelLighter(value);
  };

  const handleSaveVerdict = () => {
    if (!allAnswered || !verdict) return;
    onLogDriftCheck({ plannedRest, beforeUncomfortable, feelLighter, verdict });
    setCheckSaved(true);
  };

  const handleResetCheck = () => {
    setPlannedRest(null);
    setBeforeUncomfortable(null);
    setFeelLighter(null);
    setCheckSaved(false);
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = SOS_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setIsRunning(false);
    setTimerFinished(false);
    setSelectedPresetId(preset.id);
    setTotalSeconds(preset.minutes * 60);
    setRemainingSeconds(preset.minutes * 60);
  };

  const handleToggleTimer = () => {
    if (remainingSeconds === 0) {
      setRemainingSeconds(totalSeconds);
      setTimerFinished(false);
    }
    setIsRunning((r) => !r);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setTimerFinished(false);
    setRemainingSeconds(totalSeconds);
  };

  const handleLockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = excuseText.trim();
    if (!trimmed) return;
    onAddPlanLock(trimmed);
    setExcuseText('');
    setShowLockForm(false);
  };

  const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const secs = String(remainingSeconds % 60).padStart(2, '0');
  const timerProgress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0;

  const avoidanceCount = driftLogs.filter((d) => d.verdict === 'avoidance').length;
  const activeLocks = planLocks.filter((l) => !formatRemainingCooldown(l.unlockAt, nowMs).expired);

  return (
    <div className="animate-view space-y-6">
      <header className="flex items-end justify-between gap-4 pt-1">
        <div>
          <p className="journal-date" style={{ color: 'var(--accent-danger)' }}>
            Anti-drift protocol
          </p>
          <h1 className="large-title mt-1">Pause & Reset</h1>
        </div>
        <div className="pb-1 text-right">
          <p className="tabular text-[20px] font-semibold leading-none">{avoidanceCount}</p>
          <p className="mt-1 text-[10.5px] text-[var(--bg-text-muted)]">caught</p>
        </div>
      </header>

      {missedYesterday.missed && (
        <div className="paper-sos rounded-2xl px-4 py-3.5">
          <p className="text-[13.5px] leading-snug text-[var(--accent-danger-text)]">
            {missedYesterday.message}
          </p>
        </div>
      )}

      {/* 1. Honest Check */}
      <section className="paper-card rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Rest or avoidance?</h2>
          {(plannedRest !== null || beforeUncomfortable !== null || feelLighter !== null) && (
            <button
              type="button"
              onClick={handleResetCheck}
              className="text-[12px] text-[var(--bg-text-muted)] underline underline-offset-4"
            >
              Reset
            </button>
          )}
        </div>

        <div className="mt-4 divide-y divide-[var(--border-subtle)]">
          {[
            { key: 'planned' as const, q: 'Was this rest planned?', val: plannedRest },
            {
              key: 'uncomfortable' as const,
              q: 'Right before something hard?',
              val: beforeUncomfortable,
            },
            { key: 'lighter' as const, q: 'Feel lighter in an hour?', val: feelLighter },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1">
              <span className="text-[14px] text-[var(--bg-text)]">{item.q}</span>
              <div className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-subtle)] p-0.5">
                <button
                  type="button"
                  onClick={() => handleSelectAnswer(item.key, true)}
                  className="spring-tap rounded-full px-3 py-1 text-[12px] font-medium"
                  style={
                    item.val === true
                      ? {
                          backgroundColor:
                            item.key === 'uncomfortable'
                              ? 'var(--accent-danger)'
                              : 'var(--accent-success)',
                          color: '#fcfaf4',
                        }
                      : { color: 'var(--bg-text-muted)' }
                  }
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAnswer(item.key, false)}
                  className="spring-tap rounded-full px-3 py-1 text-[12px] font-medium"
                  style={
                    item.val === false
                      ? {
                          backgroundColor:
                            item.key === 'uncomfortable'
                              ? 'var(--accent-success)'
                              : 'var(--accent-danger)',
                          color: '#fcfaf4',
                        }
                      : { color: 'var(--bg-text-muted)' }
                  }
                >
                  No
                </button>
              </div>
            </div>
          ))}
        </div>

        {verdict && (
          <div
            className="mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3"
            style={{
              backgroundColor:
                verdict === 'rest' ? 'var(--accent-success-bg)' : 'var(--accent-danger-bg)',
              borderColor:
                verdict === 'rest'
                  ? 'var(--accent-success-border)'
                  : 'var(--accent-danger-border)',
            }}
          >
            <div>
              <p
                className="text-[13.5px] font-semibold"
                style={{
                  color:
                    verdict === 'rest'
                      ? 'var(--accent-success-text)'
                      : 'var(--accent-danger-text)',
                }}
              >
                {verdict === 'rest' ? 'Take true rest.' : 'Avoidance — start for 5 minutes.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveVerdict}
              disabled={checkSaved}
              className="paper-btn-secondary spring-tap inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11.5px]"
            >
              {checkSaved && <Check className="h-3 w-3" />}
              {checkSaved ? 'Logged' : 'Log'}
            </button>
          </div>
        )}
      </section>

      {/* 2. Floor Timer */}
      <section className="paper-card rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="section-title">Floor timer</h2>
          <span className="eyebrow shrink-0">Stop at zero OK</span>
        </div>

        <div className="mt-5 flex flex-col items-center">
          <ProgressRing
            progress={timerProgress}
            size={148}
            strokeWidth={7}
            color={timerFinished ? 'var(--accent-success)' : 'var(--accent-danger)'}
          >
            <span className="tabular text-[34px] font-extrabold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
              {mins}:{secs}
            </span>
            <span className="text-[11px] text-[var(--bg-text-muted)]">
              {timerFinished ? 'Done' : isRunning ? 'Running' : 'Ready'}
            </span>
          </ProgressRing>

          <div className="mt-5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleTimer}
              className="paper-btn-primary spring-tap inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[13.5px]"
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4" strokeWidth={2} />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" strokeWidth={2} />
                  {remainingSeconds === 0
                    ? 'Restart'
                    : remainingSeconds < totalSeconds
                      ? 'Resume'
                      : 'Start'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleResetTimer}
              aria-label="Reset timer"
              className="paper-btn-secondary spring-tap flex h-10 w-10 items-center justify-center rounded-full"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </div>

        <div className="ledger-rule mt-5 divide-y divide-[var(--border-subtle)] pt-1">
          {SOS_PRESETS.map((preset) => {
            const active = preset.id === selectedPresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className="spring-tap flex w-full items-center justify-between py-3 text-left"
              >
                <span
                  className={`text-[13.5px] ${
                    active ? 'font-semibold text-[var(--bg-text)]' : 'text-[var(--bg-text-secondary)]'
                  }`}
                >
                  {preset.label}
                </span>
                <span
                  className="tabular text-[11.5px]"
                  style={{ color: active ? 'var(--accent-danger)' : 'var(--bg-text-muted)' }}
                >
                  {preset.minutes}m
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. 7-Day Doubt Lock */}
      <section className="paper-card rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="section-title">7-day cooldown</h2>
          <span className="tabular text-[12px] text-[var(--bg-text-muted)]">
            {activeLocks.length} locked
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowLockForm((v) => !v)}
          className="spring-tap mt-4 flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 py-3 text-[13.5px] font-medium"
          style={{
            backgroundColor: 'var(--accent-danger-bg)',
            borderColor: 'var(--accent-danger-border)',
            color: 'var(--accent-danger-text)',
          }}
        >
          <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          <span>{showLockForm ? 'Cancel' : 'Lock a doubt for 7 days'}</span>
        </button>

        {showLockForm && (
          <form onSubmit={handleLockSubmit} className="mt-3 space-y-2.5">
            <textarea
              rows={2}
              value={excuseText}
              onChange={(e) => setExcuseText(e.target.value)}
              placeholder="Write the thought down and revisit next week…"
              className="paper-input w-full resize-none rounded-xl px-3.5 py-2.5 text-[14px]"
              autoFocus
            />
            <button
              type="submit"
              className="paper-btn-primary spring-tap w-full rounded-xl py-2.5 text-[13.5px]"
            >
              Seal for 7 days
            </button>
          </form>
        )}

        {planLocks.length > 0 && (
          <div className="ledger-rule mt-4 divide-y divide-[var(--border-subtle)]">
            {planLocks.map((lock) => {
              const cd = formatRemainingCooldown(lock.unlockAt, nowMs);
              return (
                <div key={lock.id} className="py-3.5 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[14px] font-medium leading-snug text-[var(--bg-text)]">
                      “{lock.thought}”
                    </p>
                    <button
                      type="button"
                      onClick={() => onDeletePlanLock(lock.id)}
                      aria-label="Remove entry"
                      className="spring-tap shrink-0 p-1 text-[var(--bg-text-muted)] hover:text-[var(--accent-danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[var(--bg-text-muted)]">
                    <Clock className="h-3 w-3" />
                    <span className="tabular">{cd.text}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
