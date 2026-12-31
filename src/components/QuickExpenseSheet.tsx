import React, { useEffect, useState } from 'react';
import { X, IndianRupee } from 'lucide-react';
import type { ExpenseCategory, ExpenseEntry, PaymentMode } from '../types';
import { EXPENSE_CATEGORIES } from '../data/expenseCategories';
import { formatINR } from './ExpenseQuickCard';

interface QuickExpenseSheetProps {
  open: boolean;
  todayKey: string;
  todayTotal: number;
  onClose: () => void;
  onAddExpense: (entry: Omit<ExpenseEntry, 'id' | 'createdAt'>) => void;
}

const MODES: Array<{ id: PaymentMode; label: string }> = [
  { id: 'upi', label: 'UPI' },
  { id: 'card', label: 'Card' },
  { id: 'cash', label: 'Cash' },
];

export const QuickExpenseSheet: React.FC<QuickExpenseSheetProps> = ({
  open,
  todayKey,
  todayTotal,
  onClose,
  onAddExpense,
}) => {
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');
  const [mode, setMode] = useState<PaymentMode>('upi');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Lift bottom sheet cleanly above iOS keyboard + native accessory bar so Save is never covered
  useEffect(() => {
    if (!open) {
      setKeyboardOffset(0);
      return;
    }
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardOffset(offset);
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, [open]);

  if (!open) return null;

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
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Quick add expense"
    >
      {/* Backdrop scrim */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close expense sheet"
        className="m3-scrim absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      {/* Bottom Sheet */}
      <div
        className="m3-sheet relative z-10 max-h-[90dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[28px] border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 pt-3 shadow-2xl transition-[margin-bottom] duration-200"
        style={{
          marginBottom: keyboardOffset,
          paddingBottom:
            keyboardOffset > 0
              ? '16px'
              : 'calc(max(env(safe-area-inset-bottom), 14px) + 14px)',
        }}
      >
        {/* Drag handle */}
        <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--border-strong)]" />

        <div className="flex items-center justify-between">
          <div>
            <h2 className="section-title">Quick expense</h2>
            <p className="tabular text-[12px] text-[var(--bg-text-muted)]">
              Today so far: {formatINR(todayTotal)}
            </p>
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {/* Amount + Note */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <IndianRupee
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--bg-text-muted)]"
                strokeWidth={2.2}
              />
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="0"
                enterKeyHint="next"
                className="paper-input tabular w-full rounded-xl py-3 pr-3 pl-9 text-[18px] font-medium"
                required
              />
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What for?"
              enterKeyHint="done"
              className="paper-input flex-[1.35] rounded-xl px-3.5 py-3 text-[14.5px]"
            />
          </div>

          {/* Sliding Payment mode */}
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
                  className="relative z-10 rounded-full py-2 text-[12.5px] font-medium transition-colors duration-200"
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
            className="paper-btn-primary spring-tap mt-1 w-full rounded-full py-3 text-[14.5px]"
          >
            Save expense
          </button>
        </form>
      </div>
    </div>
  );
};
