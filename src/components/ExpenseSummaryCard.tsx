import React, { useMemo, useState } from 'react';
import { Copy, Check, Trash2 } from 'lucide-react';
import type { ExpenseCategory, ExpenseEntry, PaymentMode } from '../types';
import { formatINR } from './ExpenseQuickCard';
import { CATEGORY_ICON_MAP } from '../data/expenseCategories';
import { addDays, parseDateKey, toDateKey } from '../lib/date';

interface ExpenseSummaryCardProps {
  expenses: ExpenseEntry[];
  weekStartKey: string;
  onDeleteExpense: (id: string) => void;
}

type Period = 'week' | 'month' | 'all';

const MODE_META: Record<PaymentMode, { label: string; color: string }> = {
  upi: { label: 'UPI', color: '#1a73e8' },
  card: { label: 'Card', color: '#f9ab00' },
  cash: { label: 'Cash', color: '#34a853' },
};

export const ExpenseSummaryCard: React.FC<ExpenseSummaryCardProps> = ({
  expenses,
  weekStartKey,
  onDeleteExpense,
}) => {
  const [period, setPeriod] = useState<Period>('week');
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    const today = toDateKey();
    if (period === 'all') return expenses;
    if (period === 'week') {
      const weekEnd = addDays(weekStartKey, 6);
      return expenses.filter((e) => e.date >= weekStartKey && e.date <= weekEnd);
    }
    // Current month of today
    const monthPrefix = today.slice(0, 7); // YYYY-MM
    return expenses.filter((e) => e.date.startsWith(monthPrefix));
  }, [expenses, period, weekStartKey]);

  const summary = useMemo(() => {
    const total = filtered.reduce((sum, e) => sum + e.amount, 0);
    const byMode: Record<PaymentMode, number> = { upi: 0, card: 0, cash: 0 };
    const byCategory = new Map<ExpenseCategory, number>();
    const uniqueDays = new Set<string>();

    for (const e of filtered) {
      byMode[e.mode] = (byMode[e.mode] ?? 0) + e.amount;
      byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount);
      uniqueDays.add(e.date);
    }

    const categories = Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1]);
    const dayDivisor =
      period === 'week' ? 7 : Math.max(1, uniqueDays.size);
    const avgPerDay = total / dayDivisor;

    return { total, byMode, categories, count: filtered.length, avgPerDay };
  }, [filtered, period]);

  const recentEntries = useMemo(
    () => [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
    [filtered],
  );

  const handleCopy = async () => {
    const title =
      period === 'week'
        ? `Weekly Spending (${weekStartKey})`
        : period === 'month'
          ? `Monthly Spending (${toDateKey().slice(0, 7)})`
          : 'Total Spending Summary';

    const lines = [
      `${title}: ${formatINR(summary.total)} (${summary.count} txns · ${formatINR(Math.round(summary.avgPerDay))}/day avg)`,
      `Modes: UPI ${formatINR(summary.byMode.upi)} · Card ${formatINR(summary.byMode.card)} · Cash ${formatINR(summary.byMode.cash)}`,
      ...summary.categories.map(([cat, amt]) => `- ${cat}: ${formatINR(amt)}`),
    ];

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
    <section className="paper-card space-y-4 rounded-2xl p-5" aria-label="Spending summary">
      <div className="flex items-center justify-between gap-2">
        <h2 className="section-title">Spending summary</h2>
        {summary.count > 0 && (
          <button
            type="button"
            onClick={handleCopy}
            className="spring-tap inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium text-[var(--bg-text-secondary)] hover:bg-[var(--surface-subtle)]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--accent-success)]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>

      {/* Sliding Period Switcher */}
      <div
        className="relative grid grid-cols-3 rounded-full p-1"
        style={{ backgroundColor: 'var(--surface-seg)' }}
      >
        <span
          aria-hidden="true"
          className="m3-seg-thumb pointer-events-none absolute top-1 bottom-1 left-1 rounded-full"
          style={{
            width: 'calc((100% - 8px) / 3)',
            backgroundColor: 'var(--surface-seg-active)',
            transform: `translateX(${(['week', 'month', 'all'].indexOf(period)) * 100}%)`,
          }}
        />
        {(
          [
            { id: 'week', label: 'Week' },
            { id: 'month', label: 'Month' },
            { id: 'all', label: 'All time' },
          ] as const
        ).map((opt) => {
          const active = period === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPeriod(opt.id)}
              className="relative z-10 rounded-full py-1.5 text-[12px] font-medium transition-colors duration-200"
              style={{
                color: active ? 'var(--surface-seg-active-text)' : 'var(--bg-text-secondary)',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Total & Daily Avg */}
      <div className="flex items-end justify-between gap-4 pt-1">
        <div>
          <p className="eyebrow">Total spent</p>
          <p className="tabular mt-1 text-[28px] font-medium leading-none tracking-tight">
            {formatINR(summary.total)}
          </p>
        </div>
        <div className="text-right">
          <p className="tabular text-[13px] font-medium text-[var(--bg-text-secondary)]">
            {formatINR(Math.round(summary.avgPerDay))}/day
          </p>
          <p className="text-[11px] text-[var(--bg-text-muted)]">
            {summary.count} {summary.count === 1 ? 'entry' : 'entries'}
          </p>
        </div>
      </div>

      {summary.count === 0 ? (
        <p className="ledger-rule pt-4 text-[13px] text-[var(--bg-text-muted)]">
          No expenses logged for this period yet. Add payments from the Today tab.
        </p>
      ) : (
        <>
          {/* Payment Mode Stacked Bar */}
          <div className="space-y-2.5">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--ring-track)]">
              {(['upi', 'card', 'cash'] as PaymentMode[]).map((m) => {
                const pct = summary.total > 0 ? (summary.byMode[m] / summary.total) * 100 : 0;
                if (pct <= 0) return null;
                return (
                  <div
                    key={m}
                    className="h-full transition-all duration-400"
                    style={{ width: `${pct}%`, backgroundColor: MODE_META[m].color }}
                  />
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {(['upi', 'card', 'cash'] as PaymentMode[]).map((m) => {
                const pct =
                  summary.total > 0 ? Math.round((summary.byMode[m] / summary.total) * 100) : 0;
                return (
                  <div key={m} className="rounded-xl bg-[var(--surface-subtle)] px-2 py-2">
                    <div className="flex items-center justify-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: MODE_META[m].color }}
                      />
                      <span className="text-[11px] font-medium text-[var(--bg-text-secondary)]">
                        {MODE_META[m].label}
                      </span>
                    </div>
                    <p className="tabular mt-1 text-[13px] font-semibold">
                      {formatINR(summary.byMode[m])}
                    </p>
                    <p className="tabular text-[10px] text-[var(--bg-text-muted)]">{pct}%</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Categories Breakdown */}
          <div className="ledger-rule space-y-2.5 pt-4">
            <p className="eyebrow">By category</p>
            {summary.categories.map(([cat, amt]) => {
              const CatIcon = CATEGORY_ICON_MAP[cat] ?? CATEGORY_ICON_MAP.Other;
              const pct = summary.total > 0 ? Math.round((amt / summary.total) * 100) : 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <CatIcon className="h-3.5 w-3.5 text-[var(--bg-text-muted)]" strokeWidth={1.9} />
                      {cat}
                    </span>
                    <span className="tabular text-[var(--bg-text-secondary)]">
                      {formatINR(amt)}{' '}
                      <span className="text-[11px] text-[var(--bg-text-muted)]">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--ring-track)]">
                    <div
                      className="h-full rounded-full transition-all duration-400"
                      style={{
                        width: `${Math.max(pct, 3)}%`,
                        backgroundColor: 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Items */}
          {recentEntries.length > 0 && (
            <div className="ledger-rule pt-3">
              <p className="eyebrow mb-1">Recent</p>
              <div className="divide-y divide-[var(--border-subtle)]">
                {recentEntries.map((item) => (
                  <div key={item.id} className="flex items-center gap-2.5 py-2.5 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">{item.note}</p>
                      <p className="text-[11px] text-[var(--bg-text-muted)]">
                        {parseDateKey(item.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        · {MODE_META[item.mode].label} · {item.category}
                      </p>
                    </div>
                    <span className="tabular shrink-0 text-[13px] font-semibold">
                      {formatINR(item.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(item.id)}
                      aria-label="Delete expense"
                      className="spring-tap p-1 text-[var(--bg-text-muted)] hover:text-[var(--accent-danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};
