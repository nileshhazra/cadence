import React, { useState } from 'react';
import { Plus, Trash2, IndianRupee } from 'lucide-react';
import type { ExpenseCategory, ExpenseEntry, PaymentMode } from '../types';
import { CATEGORY_ICON_MAP, EXPENSE_CATEGORIES } from '../data/expenseCategories';

interface ExpenseQuickCardProps {
  todayKey: string;
  expenses: ExpenseEntry[];
  onAddExpense: (entry: Omit<ExpenseEntry, 'id' | 'createdAt'>) => void;
  onDeleteExpense: (id: string) => void;
}

const MODES: Array<{ id: PaymentMode; label: string; color: string; bg: string }> = [
  { id: 'upi', label: 'UPI', color: 'var(--accent-blue-text)', bg: 'var(--accent-blue-bg)' },
  { id: 'card', label: 'Card', color: 'var(--accent-warn-text)', bg: 'var(--accent-warn-bg)' },
  { id: 'cash', label: 'Cash', color: 'var(--accent-success-text)', bg: 'var(--accent-success-bg)' },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export const ExpenseQuickCard: React.FC<ExpenseQuickCardProps> = ({
  todayKey,
  expenses,
  onAddExpense,
  onDeleteExpense,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');
  const [mode, setMode] = useState<PaymentMode>('upi');
  const [category, setCategory] = useState<ExpenseCategory>('Food');

  const todayExpenses = expenses
    .filter((e) => e.date === todayKey)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const todayTotal = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(amountStr);
    if (!Number.isFinite(amount) || amount <= 0) return;

    onAddExpense({
      date: todayKey,
      amount: Math.round(amount * 100) / 100,
      note: note.trim() || category,
      mode,
      category,
    });

    setAmountStr('');
    setNote('');
    setShowForm(false);
  };

  return (
    <section className="space-y-2.5" aria-label="Daily expenses">
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2">
          <h3 className="eyebrow">Expenses</h3>
          <span className="tabular text-[12px] font-medium text-[var(--bg-text-secondary)]">
            {formatINR(todayTotal)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="spring-tap inline-flex items-center gap-1 text-[12px] font-medium text-[var(--bg-text-secondary)]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          {showForm ? 'Close' : 'Add'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="paper-card space-y-3 rounded-2xl p-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <IndianRupee
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--bg-text-muted)]"
                strokeWidth={2}
              />
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="0"
                className="paper-input tabular w-full rounded-xl py-2.5 pr-3 pl-8 text-[15px] font-medium"
                autoFocus
                required
              />
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What for?"
              className="paper-input flex-[1.4] rounded-xl px-3.5 py-2.5 text-[14px]"
            />
          </div>

          {/* Sliding Payment mode: UPI / Card / Cash */}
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
                transform: `translateX(${(['upi', 'card', 'cash'].indexOf(mode)) * 100}%)`,
              }}
            />
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className="relative z-10 rounded-full py-1.5 text-[12px] font-medium transition-colors duration-200"
                  style={{
                    color: active ? 'var(--surface-seg-active-text)' : 'var(--bg-text-secondary)',
                  }}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Consistent 4×2 Icon Category Grid */}
          <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Category">
            {EXPENSE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setCategory(cat.id)}
                  className="spring-tap flex flex-col items-center justify-center gap-1.5 rounded-2xl border py-2.5"
                  style={{
                    backgroundColor: active ? 'var(--accent-blue-bg)' : 'var(--surface-subtle)',
                    borderColor: active ? 'var(--accent-blue-border)' : 'transparent',
                    color: active ? 'var(--accent-blue-text)' : 'var(--bg-text-secondary)',
                  }}
                >
                  <Icon
                    className={`h-[18px] w-[18px] ${active ? 'm3-icon-pop' : ''}`}
                    strokeWidth={active ? 2.15 : 1.75}
                  />
                  <span className="text-[11px] font-medium leading-none">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="submit"
            className="paper-btn-primary spring-tap w-full rounded-full py-2.5 text-[13.5px]"
          >
            Save expense
          </button>
        </form>
      )}

      {todayExpenses.length > 0 && (
        <div className="paper-card overflow-hidden rounded-2xl">
          {todayExpenses.map((item, idx) => {
            const modeMeta = MODES.find((m) => m.id === item.mode) ?? MODES[0];
            const CatIcon = CATEGORY_ICON_MAP[item.category] ?? CATEGORY_ICON_MAP.Other;
            const timeLabel = new Date(item.createdAt).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
            });

            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 px-4 py-3 ${idx > 0 ? 'ledger-rule' : ''}`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-subtle)] text-[var(--bg-text-secondary)]">
                  <CatIcon className="h-4 w-4" strokeWidth={1.85} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-[14px] font-medium">{item.note}</p>
                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                      style={{ backgroundColor: modeMeta.bg, color: modeMeta.color }}
                    >
                      {modeMeta.label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-[var(--bg-text-muted)]">
                    {item.category} · {timeLabel}
                  </p>
                </div>

                <span className="tabular shrink-0 text-[14px] font-semibold">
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
            );
          })}
        </div>
      )}
    </section>
  );
};
