import type { CadenceState, DayType } from '../types';
import { DEFAULT_ROUTINES } from '../data/defaults';

export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(key: string, delta: number): string {
  const dt = parseDateKey(key);
  dt.setDate(dt.getDate() + delta);
  return toDateKey(dt);
}

/**
 * Auto-suggest day type:
 * Sat/Sun -> weekend
 * Tue/Wed/Thu -> office (3x/wk)
 * Mon/Fri -> wfh (2x/wk)
 */
export function suggestDayType(date: Date = new Date()): DayType {
  const day = date.getDay();
  if (day === 0 || day === 6) return 'weekend';
  if (day === 2 || day === 3 || day === 4) return 'office';
  return 'wfh';
}

export function formatHeaderDate(dateKey: string): string {
  const dt = parseDateKey(dateKey);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function getWeekStartKey(date: Date = new Date()): string {
  const dt = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = dt.getDay(); // 0=Sun, 1=Mon
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return toDateKey(dt);
}

export function formatWeekRange(weekStartKey: string): string {
  const start = parseDateKey(weekStartKey);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${fmt(start)} – ${fmt(end)}`;
}

export function formatShortWeekLabel(weekStartKey: string): string {
  const start = parseDateKey(weekStartKey);
  return start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Hey, night owl';
  if (h < 9) return 'Rise and build';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Steady afternoon';
  if (h < 21) return 'Good evening';
  return 'Ease into night';
}

export interface StreakDetails {
  current: number;
  startDate: string | null; // YYYY-MM-DD of current streak start
  longest: number;
  totalActiveDays: number;
  broken: boolean;
  lastActiveDate: string | null;
  last14Days: Array<{ key: string; label: string; active: boolean; isToday: boolean }>;
}

export function getStreakDetails(state: CadenceState, todayKey: string): StreakDetails {
  const isDayCounted = (key: string) => {
    const log = state.dailyLogs[key];
    if (!log) return false;
    const completedCustom = log.customTasks.filter((t) => t.completed).length;
    return log.completedIds.length + completedCustom > 0;
  };

  const activeKeys = Object.keys(state.dailyLogs).filter(isDayCounted).sort();
  const totalActiveDays = activeKeys.length;
  const lastActiveDate = activeKeys.length > 0 ? activeKeys[activeKeys.length - 1] : null;

  // Current streak (anchored at today or yesterday)
  const todayActive = isDayCounted(todayKey);
  const yesterdayKey = addDays(todayKey, -1);
  let current = 0;
  let startDate: string | null = null;

  if (todayActive || isDayCounted(yesterdayKey)) {
    let cursor = todayActive ? todayKey : yesterdayKey;
    for (let i = 0; i < 365; i++) {
      if (isDayCounted(cursor)) {
        current++;
        startDate = cursor;
        cursor = addDays(cursor, -1);
      } else {
        break;
      }
    }
  }

  // Longest streak across all recorded history
  let longest = 0;
  let run = 0;
  let prevKey: string | null = null;
  for (const key of activeKeys) {
    if (prevKey && addDays(prevKey, 1) === key) {
      run++;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prevKey = key;
  }

  // Broken if user had at least one active day before yesterday, and current streak is 0
  const broken = current === 0 && lastActiveDate !== null && lastActiveDate < yesterdayKey;

  // Last 14 days visual strip (oldest -> today)
  const last14Days = [];
  for (let i = 13; i >= 0; i--) {
    const key = addDays(todayKey, -i);
    const dt = parseDateKey(key);
    last14Days.push({
      key,
      label: dt.toLocaleDateString('en-US', { weekday: 'narrow' }),
      active: isDayCounted(key),
      isToday: i === 0,
    });
  }

  return {
    current,
    startDate,
    longest,
    totalActiveDays,
    broken,
    lastActiveDate,
    last14Days,
  };
}

/**
 * Compute consecutive day streak where at least 1 task (or >=50%) was completed,
 * anchored at today or yesterday (so a brand-new morning doesn't reset streak to 0).
 */
export function computeStreak(state: CadenceState, todayKey: string): number {
  return getStreakDetails(state, todayKey).current;
}

/**
 * Detect whether the user logged yesterday OR missed a core habit yesterday.
 * Returns { missed: boolean; label?: string }
 */
export function detectMissedYesterday(
  state: CadenceState,
  todayKey: string,
): { missed: boolean; missedCoreCount: number; message: string } {
  const yesterdayKey = addDays(todayKey, -1);
  const yLog = state.dailyLogs[yesterdayKey];

  // If user has never started using the app before today, don't nag on Day 1
  const otherDays = Object.keys(state.dailyLogs).filter((k) => k < todayKey);
  if (otherDays.length === 0) {
    return { missed: false, missedCoreCount: 0, message: '' };
  }

  if (!yLog) {
    return {
      missed: true,
      missedCoreCount: 1,
      message: 'Missed yesterday—no guilt. Just take the next U-turn today.',
    };
  }

  const routines = DEFAULT_ROUTINES[yLog.dayType] ?? DEFAULT_ROUTINES.office;
  const coreItems = routines.filter((r) => r.isCore);
  const missedCore = coreItems.filter((r) => !yLog.completedIds.includes(r.id));

  if (missedCore.length > 0) {
    return {
      missed: true,
      missedCoreCount: missedCore.length,
      message: `Missed ${missedCore.length} core ${missedCore.length === 1 ? 'habit' : 'habits'} yesterday—no guilt. Just take the next U-turn today.`,
    };
  }

  return { missed: false, missedCoreCount: 0, message: '' };
}

export function formatRemainingCooldown(unlockAtIso: string, nowMs: number = Date.now()): {
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  text: string;
} {
  const diff = new Date(unlockAtIso).getTime() - nowMs;
  if (diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, text: 'Cooldown complete' };
  }
  const totalMin = Math.floor(diff / 60000);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const minutes = totalMin % 60;
  if (days > 0) {
    return { expired: false, days, hours, minutes, text: `${days}d ${hours}h left` };
  }
  if (hours > 0) {
    return { expired: false, days, hours, minutes, text: `${hours}h ${minutes}m left` };
  }
  return { expired: false, days, hours, minutes, text: `${Math.max(1, minutes)}m left` };
}

/** Progress through current 90-day Quest & full Jan 1 – Jul 1, 2027 (181 days) */
export function getTransformationProgress(now: Date = new Date()): {
  dayNumber: number;
  totalDays: number;
  daysRemaining: number;
  percent: number;
  quarterLabel: string;
  quarterDay: number;
  quarterTotal: number;
  quarterDaysLeft: number;
  quarterPercent: number;
  status: 'upcoming' | 'active' | 'complete';
} {
  const start = new Date(2027, 0, 1).getTime();
  const q1End = new Date(2027, 3, 1).getTime(); // Apr 1 (90 days: Jan 1 - Mar 31)
  const end = new Date(2027, 6, 1).getTime();
  const cur = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const totalDays = Math.round((end - start) / 86400000);
  const q1Total = Math.round((q1End - start) / 86400000);
  const q2Total = totalDays - q1Total;

  if (cur < start) {
    return {
      dayNumber: 0,
      totalDays,
      daysRemaining: totalDays,
      percent: 0,
      quarterLabel: 'Q1 Quest',
      quarterDay: 0,
      quarterTotal: q1Total,
      quarterDaysLeft: q1Total,
      quarterPercent: 0,
      status: 'upcoming',
    };
  }
  if (cur >= end) {
    return {
      dayNumber: totalDays,
      totalDays,
      daysRemaining: 0,
      percent: 100,
      quarterLabel: 'Q2 Quest',
      quarterDay: q2Total,
      quarterTotal: q2Total,
      quarterDaysLeft: 0,
      quarterPercent: 100,
      status: 'complete',
    };
  }
  const dayNumber = Math.floor((cur - start) / 86400000) + 1;
  const inQ1 = cur < q1End;
  const quarterDay = inQ1 ? dayNumber : dayNumber - q1Total;
  const quarterTotal = inQ1 ? q1Total : q2Total;
  return {
    dayNumber,
    totalDays,
    daysRemaining: Math.max(0, totalDays - dayNumber),
    percent: Math.round((dayNumber / totalDays) * 100),
    quarterLabel: inQ1 ? 'Q1 · 90-Day Quest' : 'Q2 · 90-Day Quest',
    quarterDay,
    quarterTotal,
    quarterDaysLeft: Math.max(0, quarterTotal - quarterDay),
    quarterPercent: Math.round((quarterDay / quarterTotal) * 100),
    status: 'active',
  };
}
