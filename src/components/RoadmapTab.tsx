import React, { useState } from 'react';
import { ChevronDown, Check, Minus, Plus, Edit3 } from 'lucide-react';
import type { MainQuest, QuestsState, RoadmapPhase, TrafficLight } from '../types';
import { getTransformationProgress } from '../lib/date';

interface RoadmapTabProps {
  phases: RoadmapPhase[];
  quests: QuestsState;
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
  onUpdateCounter: (phaseId: string, milestoneId: string, delta: number) => void;
  onUpdatePhaseStatus: (phaseId: string, status: TrafficLight) => void;
  onUpdateMainQuest: (id: 'work' | 'life', patch: Partial<MainQuest>) => void;
  onToggleSideQuest: (id: string) => void;
}

const LIGHT_META: Record<TrafficLight, { color: string; bg: string; label: string }> = {
  green: { color: 'var(--accent-success)', bg: 'var(--accent-success-bg)', label: 'On track' },
  yellow: { color: 'var(--accent-warn)', bg: 'var(--accent-warn-bg)', label: 'Needs tweak' },
  red: { color: 'var(--accent-danger)', bg: 'var(--accent-danger-bg)', label: 'Off track' },
};

const CYCLE: TrafficLight[] = ['green', 'yellow', 'red'];

export const RoadmapTab: React.FC<RoadmapTabProps> = ({
  phases,
  quests,
  onToggleMilestone,
  onUpdateCounter,
  onUpdatePhaseStatus,
  onUpdateMainQuest,
  onToggleSideQuest,
}) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'phase-1': true,
    'phase-2': false,
    'phase-3': false,
  });
  const [openQuestId, setOpenQuestId] = useState<'work' | 'life' | null>(null);
  const [editingQuestId, setEditingQuestId] = useState<'work' | 'life' | null>(null);

  const journey = getTransformationProgress();
  const allMilestones = phases.flatMap((p) => p.milestones);
  const completedCount = allMilestones.filter((m) => m.completed).length;
  const totalCount = allMilestones.length;
  const overallPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="animate-view space-y-6">
      <header className="flex items-end justify-between gap-4 pt-1">
        <div>
          <p className="journal-date">Jan – Jul 2027 · {journey.quarterDaysLeft}d left in Q1</p>
          <h1 className="large-title mt-1">Roadmap</h1>
        </div>
        <div className="pb-1 text-right">
          <p className="tabular text-[20px] font-semibold leading-none">{overallPct}%</p>
          <p className="mt-1 tabular text-[10.5px] text-[var(--bg-text-muted)]">
            {completedCount}/{totalCount} done
          </p>
        </div>
      </header>

      {/* Main Quests */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="eyebrow">90-day main quests</h2>
          <span className="text-[11px] text-[var(--bg-text-muted)]">DE Assoc · GenAI · DE Pro</span>
        </div>

        <div className="paper-card overflow-hidden rounded-2xl">
          {quests.mainQuests.map((q, idx) => {
            const isOpen = openQuestId === q.id;
            const isEditing = editingQuestId === q.id;
            const meta = LIGHT_META[q.status];
            const nextStatus = CYCLE[(CYCLE.indexOf(q.status) + 1) % CYCLE.length];

            return (
              <div key={q.id} className={idx > 0 ? 'ledger-rule' : ''}>
                <div className="flex items-start justify-between gap-3 p-5">
                  <button
                    type="button"
                    onClick={() => setOpenQuestId(isOpen ? null : q.id)}
                    className="spring-tap min-w-0 flex-1 text-left"
                  >
                    <p className="eyebrow">{q.domain}</p>
                    <h3 className="section-title mt-1 leading-snug">{q.title}</h3>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateMainQuest(q.id, { status: nextStatus })}
                    className="spring-tap mt-1 flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{ backgroundColor: meta.bg, color: meta.color }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                    {meta.label}
                  </button>
                </div>

                {isOpen && (
                  <div className="m3-expand ledger-rule space-y-3 bg-[var(--surface-elevated)] px-5 py-4">
                    <div className="flex items-center justify-between">
                      <span className="eyebrow">Quest blueprint</span>
                      <button
                        type="button"
                        onClick={() => setEditingQuestId(isEditing ? null : q.id)}
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--bg-text-secondary)]"
                      >
                        <Edit3 className="h-3 w-3" />
                        {isEditing ? 'Done' : 'Edit'}
                      </button>
                    </div>

                    {[
                      { key: 'because' as const, prompt: 'Why it matters' },
                      { key: 'verifiableActions' as const, prompt: '90-day actions' },
                      { key: 'excitingBecause' as const, prompt: 'Why it excites me' },
                      { key: 'accountability' as const, prompt: 'Accountability' },
                    ].map((field) => (
                      <div key={field.key}>
                        <p className="text-[11px] font-medium text-[var(--bg-text-muted)]">
                          {field.prompt}
                        </p>
                        {isEditing ? (
                          <textarea
                            rows={2}
                            value={q[field.key]}
                            onChange={(e) =>
                              onUpdateMainQuest(q.id, { [field.key]: e.target.value })
                            }
                            className="paper-input mt-1 w-full resize-none rounded-xl px-3 py-2 text-[13px]"
                          />
                        ) : (
                          <p className="mt-0.5 text-[13.5px] leading-relaxed text-[var(--bg-text-secondary)]">
                            {q[field.key]}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Side Quests & Maintenance */}
      <section className="paper-card rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="eyebrow">Side quests</h2>
          <span className="text-[11px] text-[var(--bg-text-muted)]">Optional</span>
        </div>

        <div className="mt-3 divide-y divide-[var(--border-subtle)]">
          {quests.sideQuests.map((sq) => (
            <button
              key={sq.id}
              type="button"
              onClick={() => onToggleSideQuest(sq.id)}
              className="spring-tap flex w-full items-center gap-3 py-3 text-left"
            >
              <span
                className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border"
                style={{
                  backgroundColor: sq.done ? 'var(--accent-success)' : 'transparent',
                  borderColor: sq.done ? 'var(--accent-success)' : 'var(--border-strong)',
                  color: '#fcfaf4',
                }}
              >
                {sq.done && <Check className="h-2.5 w-2.5" strokeWidth={2.75} />}
              </span>
              <span
                className={`text-[13.5px] ${
                  sq.done ? 'text-[var(--bg-text-muted)] line-through' : ''
                }`}
              >
                {sq.text}
              </span>
            </button>
          ))}
        </div>

        <p className="ledger-rule mt-3 pt-3 text-[12px] text-[var(--bg-text-muted)]">
          <span className="font-medium text-[var(--bg-text-secondary)]">Maintenance:</span>{' '}
          {quests.maintenance.join(' · ')}
        </p>
      </section>

      {/* Execution Milestones */}
      <section className="space-y-3">
        <h2 className="eyebrow px-0.5">Milestones</h2>

        {phases.map((phase) => {
          const isOpen = expanded[phase.id] ?? false;
          const phaseDone = phase.milestones.filter((m) => m.completed).length;
          const phaseTotal = phase.milestones.length;
          const status: TrafficLight = phase.trafficLight ?? 'green';
          const light = LIGHT_META[status];
          const nextLight = CYCLE[(CYCLE.indexOf(status) + 1) % CYCLE.length];

          return (
            <div key={phase.id} className="paper-card overflow-hidden rounded-2xl">
              <div className="flex items-center justify-between gap-3 p-5">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => ({ ...prev, [phase.id]: !isOpen }))}
                  aria-expanded={isOpen}
                  className="spring-tap min-w-0 flex-1 text-left"
                >
                  <p className="eyebrow">
                    {phase.label} · {phase.months}
                  </p>
                  <h3 className="section-title mt-0.5">{phase.subtitle}</h3>
                </button>

                <div className="flex shrink-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onUpdatePhaseStatus(phase.id, nextLight)}
                    aria-label={light.label}
                    className="spring-tap h-3 w-3 rounded-full"
                    style={{ backgroundColor: light.color }}
                  />
                  <span className="tabular text-[12px] text-[var(--bg-text-muted)]">
                    {phaseDone}/{phaseTotal}
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => ({ ...prev, [phase.id]: !isOpen }))}
                    aria-label="Toggle phase"
                    className="text-[var(--bg-text-muted)]"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="m3-expand ledger-rule divide-y divide-[var(--border-subtle)]">
                  {phase.milestones.map((m) => (
                    <div key={m.id} className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => onToggleMilestone(phase.id, m.id)}
                        className="spring-tap flex w-full items-start gap-3 text-left"
                      >
                        <span
                          key={m.completed ? 'done' : 'todo'}
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                            m.completed ? 'm3-check-pop' : ''
                          }`}
                          style={{
                            backgroundColor: m.completed ? 'var(--accent-success)' : 'transparent',
                            borderColor: m.completed
                              ? 'var(--accent-success)'
                              : 'var(--border-strong)',
                            color: '#fcfaf4',
                          }}
                        >
                          {m.completed && <Check className="h-3 w-3" strokeWidth={2.75} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-[14px] font-medium leading-snug ${
                              m.completed ? 'text-[var(--bg-text-muted)] line-through' : ''
                            }`}
                          >
                            {m.title}
                          </p>
                          <p className="mt-0.5 text-[12.5px] leading-snug text-[var(--bg-text-muted)]">
                            {m.detail}
                          </p>
                        </div>
                      </button>

                      {m.counter && (
                        <div className="mt-3 flex items-center justify-between gap-3 pl-8">
                          <span key={m.counter.current} className="m3-num-pop tabular text-[12px] text-[var(--bg-text-secondary)]">
                            {m.counter.current} / {m.counter.target}+ {m.counter.unit}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onUpdateCounter(phase.id, m.id, -(m.counter?.step ?? 1))}
                              aria-label="Decrease"
                              className="paper-btn-secondary spring-tap flex h-7 w-7 items-center justify-center rounded-full"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateCounter(phase.id, m.id, m.counter?.step ?? 1)}
                              aria-label="Increase"
                              className="paper-btn-primary spring-tap flex h-7 w-7 items-center justify-center rounded-full"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
};
