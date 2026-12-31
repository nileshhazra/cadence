import React from 'react';
import {
  Utensils,
  Car,
  Receipt,
  ShoppingBag,
  HeartPulse,
  Gamepad2,
  GraduationCap,
  MoreHorizontal,
} from 'lucide-react';
import type { ExpenseCategory } from '../types';

export const EXPENSE_CATEGORIES: Array<{
  id: ExpenseCategory;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'Food', label: 'Food', icon: Utensils },
  { id: 'Travel', label: 'Travel', icon: Car },
  { id: 'Bills', label: 'Bills', icon: Receipt },
  { id: 'Shopping', label: 'Shop', icon: ShoppingBag },
  { id: 'Health', label: 'Health', icon: HeartPulse },
  { id: 'Fun', label: 'Fun', icon: Gamepad2 },
  { id: 'Learning', label: 'Learn', icon: GraduationCap },
  { id: 'Other', label: 'Other', icon: MoreHorizontal },
];

export const CATEGORY_ICON_MAP: Record<
  ExpenseCategory,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.id, c.icon])) as Record<
  ExpenseCategory,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
>;
