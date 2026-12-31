import type { CadenceState, DailyLog, WeeklyScorecard } from '../types';
import { DEFAULT_QUESTS, DEFAULT_ROADMAP, DEFAULT_WHEEL } from '../data/defaults';
import { formatWeekRange, getWeekStartKey, suggestDayType, toDateKey } from './date';

export const STORAGE_KEY = 'cadence.os.state';
export const SCHEMA_VERSION = 6;

export function createInitialState(): CadenceState {
  const today = toDateKey();
  return {
    schemaVersion: SCHEMA_VERSION,
    dailyLogs: {
      [today]: {
        date: today,
        dayType: suggestDayType(),
        completedIds: [],
        customTasks: [],
        postTravelMode: false,
        manifesto: { mit: '', scheduledInCalendar: false },
        audioStacked: false,
        audioStackNote: '',
      },
    },
    roadmap: structuredClone(DEFAULT_ROADMAP),
    quests: structuredClone(DEFAULT_QUESTS),
    wheelOfLife: { ...DEFAULT_WHEEL },
    planLocks: [],
    driftLogs: [],
    weeklyScorecards: {},
    expenses: [],
    settings: {
      theme: 'light', // Default: warm archival paper journal
      postTravelGlobal: false,
      sleepTier: 'silver',
    },
    lastUpdated: new Date().toISOString(),
  };
}

export function getOrCreateDailyLog(state: CadenceState, dateKey: string): DailyLog {
  const existing = state.dailyLogs[dateKey];
  if (existing) return existing;
  return {
    date: dateKey,
    dayType: suggestDayType(),
    completedIds: [],
    customTasks: [],
    postTravelMode: state.settings.postTravelGlobal,
    manifesto: { mit: '', scheduledInCalendar: false },
    audioStacked: false,
    audioStackNote: '',
  };
}

export function getOrCreateWeeklyScorecard(
  state: CadenceState,
  weekKey: string = getWeekStartKey(),
): WeeklyScorecard {
  const existing = state.weeklyScorecards[weekKey];
  if (existing) return existing;
  return {
    weekKey,
    label: formatWeekRange(weekKey),
    workouts: 0,
    codingSessions: 0,
    sleepReadingNights: 0,
    connectionDone: false,
    financeCheckDone: false,
    headspace: 7,
    reflection: '',
    trafficLight: 'green',
    wins: ['', ''],
    improve: '',
    topPriorities: ['', '', ''],
    updatedAt: new Date().toISOString(),
  };
}

function migrateState(raw: unknown): CadenceState {
  if (!raw || typeof raw !== 'object') return createInitialState();
  const obj = raw as Partial<CadenceState>;
  const base = createInitialState();
  const fromVersion = typeof obj.schemaVersion === 'number' ? obj.schemaVersion : 1;

  let roadmap =
    Array.isArray(obj.roadmap) && obj.roadmap.length > 0 ? obj.roadmap : base.roadmap;

  // v1 -> v2: ensure Audio Stacking milestone exists
  if (
    !roadmap.some((p) => p.milestones.some((m) => m.id === 'm1-audio')) &&
    roadmap[0]?.id === 'phase-1'
  ) {
    const audioMilestone = DEFAULT_ROADMAP[0].milestones.find((m) => m.id === 'm1-audio');
    if (audioMilestone) {
      roadmap = roadmap.map((p, idx) =>
        idx === 0
          ? {
              ...p,
              milestones: [
                ...p.milestones.slice(0, 2),
                structuredClone(audioMilestone),
                ...p.milestones.slice(2),
              ],
            }
          : p,
      );
    }
  }

  // v3/v4 -> v5: align roadmap cleanly to Databricks-specific certs (no Mosaic AI label)
  // while preserving existing counters, completions & user theme choice
  const needsDbxAlign =
    fromVersion < 5 ||
    JSON.stringify(roadmap).includes('Mosaic AI') ||
    JSON.stringify(roadmap).includes('AI-103') ||
    JSON.stringify(roadmap).includes('DP-700') ||
    JSON.stringify(obj.quests ?? '').includes('Mosaic AI') ||
    JSON.stringify(obj.quests ?? '').includes('AI-103') ||
    JSON.stringify(obj.quests ?? '').includes('DP-700');

  if (needsDbxAlign) {
    // Capture user's existing progress counters & completed flags by id
    const oldMap = new Map<string, { completed: boolean; current?: number }>();
    for (const p of roadmap) {
      for (const m of p.milestones) {
        oldMap.set(m.id, { completed: m.completed, current: m.counter?.current });
      }
    }

    roadmap = DEFAULT_ROADMAP.map((defPhase) => {
      const oldPhase = roadmap.find((p) => p.id === defPhase.id);
      return {
        ...structuredClone(defPhase),
        trafficLight: oldPhase?.trafficLight ?? 'green',
        milestones: defPhase.milestones.map((defM) => {
          const prev = oldMap.get(defM.id);
          return {
            ...structuredClone(defM),
            completed: prev?.completed ?? false,
            counter: defM.counter
              ? { ...defM.counter, current: prev?.current ?? defM.counter.current }
              : undefined,
          };
        }),
      };
    });
  }

  let quests =
    obj.quests && Array.isArray(obj.quests.mainQuests) && obj.quests.mainQuests.length > 0
      ? obj.quests
      : base.quests;

  if (needsDbxAlign) {
    quests = {
      ...base.quests,
      sideQuests: quests.sideQuests ?? base.quests.sideQuests,
      mainQuests: base.quests.mainQuests.map((defQ) => {
        const oldQ = quests.mainQuests.find((x) => x.id === defQ.id);
        return oldQ ? { ...defQ, status: oldQ.status } : defQ;
      }),
    };
  } else {
    quests = {
      ...quests,
      sideQuests: quests.sideQuests.map((sq) => ({
        ...sq,
        text: sq.text.replace(/Audio Stack/gi, 'Listen & learn'),
      })),
      maintenance: quests.maintenance.map((item) =>
        item === 'High-protein breakfasts' ? 'Balanced breakfasts' : item,
      ),
    };
  }

  // Always keep renamed milestone title tidy without touching counter/completion
  roadmap = roadmap.map((phase) => ({
    ...phase,
    milestones: phase.milestones.map((m) =>
      m.id === 'm1-audio' && /audio stack/i.test(m.title)
        ? { ...m, title: 'Listen & learn · 20 min/day' }
        : m,
    ),
  }));

  return {
    schemaVersion: SCHEMA_VERSION,
    dailyLogs: obj.dailyLogs && typeof obj.dailyLogs === 'object' ? obj.dailyLogs : base.dailyLogs,
    roadmap,
    quests,
    wheelOfLife:
      obj.wheelOfLife && typeof obj.wheelOfLife.joy === 'number'
        ? { ...DEFAULT_WHEEL, ...obj.wheelOfLife }
        : base.wheelOfLife,
    planLocks: Array.isArray(obj.planLocks) ? obj.planLocks : [],
    driftLogs: Array.isArray(obj.driftLogs) ? obj.driftLogs : [],
    weeklyScorecards:
      obj.weeklyScorecards && typeof obj.weeklyScorecards === 'object' ? obj.weeklyScorecards : {},
    expenses: Array.isArray(obj.expenses) ? obj.expenses : [],
    settings: {
      theme:
        fromVersion < 3
          ? 'light' // Introduce Paper diary default cleanly once; user can switch to Night anytime
          : obj.settings?.theme === 'light' ||
              obj.settings?.theme === 'system' ||
              obj.settings?.theme === 'dark'
            ? obj.settings.theme
            : 'light',
      postTravelGlobal: Boolean(obj.settings?.postTravelGlobal),
      sleepTier:
        obj.settings?.sleepTier === 'gold' ||
        obj.settings?.sleepTier === 'silver' ||
        obj.settings?.sleepTier === 'bronze'
          ? obj.settings.sleepTier
          : 'silver',
      bannerDismissedDate:
        typeof obj.settings?.bannerDismissedDate === 'string'
          ? obj.settings.bannerDismissedDate
          : undefined,
    },
    lastUpdated: typeof obj.lastUpdated === 'string' ? obj.lastUpdated : new Date().toISOString(),
  };
}

export function loadState(): CadenceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return migrateState(parsed);
  } catch {
    return createInitialState();
  }
}

export function saveState(state: CadenceState): void {
  try {
    const payload: CadenceState = {
      ...state,
      schemaVersion: SCHEMA_VERSION,
      lastUpdated: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportStateAsJson(state: CadenceState): void {
  const payload = {
    app: 'Cadence',
    exportedAt: new Date().toISOString(),
    data: {
      ...state,
      schemaVersion: SCHEMA_VERSION,
    },
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const datePart = toDateKey();
  a.href = url;
  a.download = `cadence-backup-${datePart}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseImportedJson(
  text: string,
): { ok: true; state: CadenceState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(text);
    const candidate =
      parsed && typeof parsed === 'object' && 'data' in parsed ? parsed.data : parsed;
    if (!candidate || typeof candidate !== 'object') {
      return { ok: false, error: 'Backup file does not contain valid Cadence data.' };
    }
    const migrated = migrateState(candidate);
    return { ok: true, state: migrated };
  } catch {
    return { ok: false, error: 'Could not read JSON file. Please pick a valid backup.' };
  }
}

export function resetState(): CadenceState {
  const fresh = createInitialState();
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  saveState(fresh);
  return fresh;
}
