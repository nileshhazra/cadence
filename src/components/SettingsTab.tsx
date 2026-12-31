import React, { useRef, useState } from 'react';
import { Download, Upload, RotateCcw, Check, AlertCircle } from 'lucide-react';
import type { CadenceState, SleepTier, ThemeMode } from '../types';
import { GUARDRAILS, SLEEP_TIER_INFO } from '../data/defaults';

interface SettingsTabProps {
  state: CadenceState;
  onChangeTheme: (theme: ThemeMode, origin?: { x: number; y: number }) => void;
  onChangeSleepTier: (tier: SleepTier) => void;
  onExport: () => void;
  onImport: (file: File) => Promise<{ ok: boolean; message: string }>;
  onReset: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  state,
  onChangeTheme,
  onChangeSleepTier,
  onExport,
  onImport,
  onReset,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const daysLogged = Object.keys(state.dailyLogs).length;
  const weeksLogged = Object.keys(state.weeklyScorecards).length;
  const locksLogged = state.planLocks.length;
  const sleepTier: SleepTier = state.settings.sleepTier ?? 'silver';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await onImport(file);
    setFeedback({ type: res.ok ? 'ok' : 'err', text: res.message });
    e.target.value = '';
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const handleExportClick = () => {
    onExport();
    setFeedback({ type: 'ok', text: 'Backup downloaded.' });
    window.setTimeout(() => setFeedback(null), 3000);
  };

  const handleConfirmReset = () => {
    onReset();
    setConfirmReset(false);
    setFeedback({ type: 'ok', text: 'Journal reset cleanly.' });
    window.setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="animate-view space-y-6">
      <header className="pt-1">
        <h1 className="large-title">Preferences</h1>
      </header>

      {/* Theme */}
      <section className="paper-card rounded-2xl p-5">
        <h2 className="eyebrow">Theme</h2>
        <div
          className="relative mt-3 grid grid-cols-3 rounded-full p-1"
          style={{ backgroundColor: 'var(--surface-seg)' }}
        >
          <span
            aria-hidden="true"
            className="m3-seg-thumb pointer-events-none absolute top-1 bottom-1 left-1 rounded-full"
            style={{
              width: 'calc((100% - 8px) / 3)',
              backgroundColor: 'var(--surface-seg-active)',
              transform: `translateX(${(['light', 'dark', 'system'].indexOf(state.settings.theme)) * 100}%)`,
            }}
          />
          {[
            { id: 'light' as ThemeMode, label: 'Light' },
            { id: 'dark' as ThemeMode, label: 'Dark' },
            { id: 'system' as ThemeMode, label: 'System' },
          ].map((opt) => {
            const active = state.settings.theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  onChangeTheme(opt.id, {
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2,
                  });
                }}
                className="relative z-10 rounded-full py-2 text-[12.5px] font-medium transition-colors duration-200"
                style={{
                  color: active ? 'var(--surface-seg-active-text)' : 'var(--bg-text-secondary)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="ledger-rule mt-5 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="eyebrow">Sleep phone rule</h2>
            <span className="text-[11px] text-[var(--bg-text-muted)]">
              {SLEEP_TIER_INFO[sleepTier].badge}
            </span>
          </div>
          <div
            className="relative mt-3 grid grid-cols-3 rounded-full p-1"
            style={{ backgroundColor: 'var(--surface-seg)' }}
          >
            <span
              aria-hidden="true"
              className="m3-seg-thumb pointer-events-none absolute top-1 bottom-1 left-1 rounded-full"
              style={{
                width: 'calc((100% - 8px) / 3)',
                backgroundColor: 'var(--surface-seg-active)',
                transform: `translateX(${(['gold', 'silver', 'bronze'].indexOf(sleepTier)) * 100}%)`,
              }}
            />
            {(['gold', 'silver', 'bronze'] as SleepTier[]).map((tier) => {
              const active = sleepTier === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => onChangeSleepTier(tier)}
                  className="relative z-10 rounded-full py-2 text-[12.5px] font-medium transition-colors duration-200"
                  style={{
                    color: active ? 'var(--surface-seg-active-text)' : 'var(--bg-text-secondary)',
                  }}
                >
                  {SLEEP_TIER_INFO[tier].label}
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-[12.5px] text-[var(--bg-text-muted)]">
            {SLEEP_TIER_INFO[sleepTier].rule}
          </p>
        </div>
      </section>

      {/* Personal Guardrails */}
      <section className="paper-card rounded-2xl p-5">
        <h2 className="eyebrow">Personal guardrails</h2>
        <div className="mt-3 divide-y divide-[var(--border-subtle)]">
          {GUARDRAILS.map((rule) => (
            <div key={rule.id} className="py-3 first:pt-1 last:pb-0">
              <p className="text-[14px] font-medium">{rule.title}</p>
              <p className="mt-0.5 text-[12.5px] text-[var(--bg-text-muted)]">{rule.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Archive & Backup */}
      <section className="paper-card space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="eyebrow">Archive</h2>
          <span className="tabular text-[11px] text-[var(--bg-text-muted)]">
            {daysLogged}d · {weeksLogged}w · {state.expenses.length} exp · {locksLogged} locked
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportClick}
            className="paper-btn-primary spring-tap flex items-center justify-center gap-2 rounded-full py-2.5 text-[13px]"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={2} />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="paper-btn-secondary spring-tap flex items-center justify-center gap-2 rounded-full py-2.5 text-[13px]"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={2} />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {feedback && (
          <div
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-[12.5px]"
            style={{
              backgroundColor:
                feedback.type === 'ok' ? 'var(--accent-success-bg)' : 'var(--accent-danger-bg)',
              color:
                feedback.type === 'ok'
                  ? 'var(--accent-success-text)'
                  : 'var(--accent-danger-text)',
            }}
          >
            {feedback.type === 'ok' ? (
              <Check className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="ledger-rule pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="spring-tap inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--accent-danger)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset journal data
            </button>
          ) : (
            <div className="space-y-2.5">
              <p className="text-[12.5px] text-[var(--bg-text-secondary)]">
                Clear every log, streak, scorecard, and roadmap entry on this device?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="spring-tap flex-1 rounded-full py-2 text-[12.5px] font-medium text-[#fcfaf4]"
                  style={{ backgroundColor: 'var(--accent-danger)' }}
                >
                  Yes, reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="paper-btn-secondary spring-tap flex-1 rounded-full py-2 text-[12.5px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
