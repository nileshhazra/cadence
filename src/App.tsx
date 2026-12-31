import { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { IndianRupee } from 'lucide-react';
import type {
  CadenceState,
  DayType,
  DriftCheckEntry,
  ExpenseEntry,
  MainQuest,
  SleepTier,
  TabId,
  ThemeMode,
  TrafficLight,
  WeeklyScorecard,
  WheelOfLife,
} from './types';
import {
  exportStateAsJson,
  getOrCreateDailyLog,
  getOrCreateWeeklyScorecard,
  loadState,
  parseImportedJson,
  resetState,
  saveState,
} from './lib/storage';
import {
  getStreakDetails,
  detectMissedYesterday,
  formatRemainingCooldown,
  toDateKey,
} from './lib/date';
import { AmbientBackground } from './components/AmbientBackground';
import { TabBar } from './components/TabBar';
import { TodayTab } from './components/TodayTab';
import { SosTab } from './components/SosTab';
import { RoadmapTab } from './components/RoadmapTab';
import { WeeklyTab } from './components/WeeklyTab';
import { SettingsTab } from './components/SettingsTab';
import { QuickExpenseSheet } from './components/QuickExpenseSheet';
import { StreakSheet } from './components/StreakSheet';
import { formatINR } from './components/ExpenseQuickCard';

const VALID_TABS: TabId[] = ['today', 'sos', 'roadmap', 'weekly', 'settings'];

function getInitialTab(): TabId {
  const hash = window.location.hash.replace('#', '').trim() as TabId;
  return VALID_TABS.includes(hash) ? hash : 'today';
}

export function App() {
  const [state, setState] = useState<CadenceState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>(() => getInitialTab());
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');
  const [todayKey] = useState(() => toDateKey());
  const [expenseSheetOpen, setExpenseSheetOpen] = useState(false);
  const [streakSheetOpen, setStreakSheetOpen] = useState(false);
  const [expenseToast, setExpenseToast] = useState<string | null>(null);

  // Persist to localStorage on every change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Hash-based routing (safe for GitHub Pages subpath hosting)
  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialTab();
      setActiveTab(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectTab = (tab: TabId) => {
    if (tab === activeTab) return;
    const prevIdx = VALID_TABS.indexOf(activeTab);
    const nextIdx = VALID_TABS.indexOf(tab);
    setNavDir(nextIdx >= prevIdx ? 'forward' : 'back');
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.history.replaceState(null, '', `#${tab}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const applyThemeClasses = (mode: ThemeMode) => {
    const root = document.documentElement;
    const meta = document.getElementById('theme-color-meta');
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const isLight = mode === 'light' || (mode === 'system' && media.matches);
    root.classList.toggle('light', isLight);
    root.classList.toggle('dark', !isLight);
    if (meta) {
      meta.setAttribute('content', isLight ? '#f8f9fa' : '#000000');
    }
    return isLight;
  };

  // Apply Dark / Light / System theme + listen for OS changes
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)');
    applyThemeClasses(state.settings.theme);
    const onChange = () => {
      if (state.settings.theme === 'system') {
        applyThemeClasses('system');
      }
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [state.settings.theme]);

  const todayLog = useMemo(() => getOrCreateDailyLog(state, todayKey), [state, todayKey]);
  const streakDetails = useMemo(() => getStreakDetails(state, todayKey), [state, todayKey]);
  const missedYesterday = useMemo(
    () => detectMissedYesterday(state, todayKey),
    [state, todayKey],
  );
  const hasActiveLock = useMemo(
    () => state.planLocks.some((l) => !formatRemainingCooldown(l.unlockAt).expired),
    [state.planLocks],
  );

  // Today handlers
  const updateTodayLog = (
    updater: (
      log: ReturnType<typeof getOrCreateDailyLog>,
    ) => ReturnType<typeof getOrCreateDailyLog>,
  ) => {
    setState((prev) => {
      const current = getOrCreateDailyLog(prev, todayKey);
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [todayKey]: updater(current),
        },
      };
    });
  };

  const handleChangeDayType = (dayType: DayType) => {
    updateTodayLog((log) => ({ ...log, dayType }));
  };

  const handleToggleRoutine = (id: string) => {
    updateTodayLog((log) => {
      const exists = log.completedIds.includes(id);
      return {
        ...log,
        completedIds: exists
          ? log.completedIds.filter((x) => x !== id)
          : [...log.completedIds, id],
      };
    });
  };

  const handleTogglePostTravel = () => {
    setState((prev) => {
      const current = getOrCreateDailyLog(prev, todayKey);
      const nextVal = !current.postTravelMode;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          postTravelGlobal: nextVal,
        },
        dailyLogs: {
          ...prev.dailyLogs,
          [todayKey]: { ...current, postTravelMode: nextVal },
        },
      };
    });
  };

  const handleUpdateManifesto = (mit: string, scheduledInCalendar: boolean) => {
    updateTodayLog((log) => ({
      ...log,
      manifesto: { mit, scheduledInCalendar },
    }));
  };

  // Toggle Audio Stacking today AND auto-sync the Roadmap Audio Stacking counter!
  const handleToggleAudioStacked = () => {
    setState((prev) => {
      const current = getOrCreateDailyLog(prev, todayKey);
      const nextVal = !current.audioStacked;
      const delta = nextVal ? 1 : -1;

      const updatedRoadmap = prev.roadmap.map((phase) => ({
        ...phase,
        milestones: phase.milestones.map((m) => {
          if (m.id !== 'm1-audio' || !m.counter) return m;
          const nextCount = Math.max(0, m.counter.current + delta);
          return {
            ...m,
            completed: nextCount >= m.counter.target ? true : m.completed,
            counter: { ...m.counter, current: nextCount },
          };
        }),
      }));

      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [todayKey]: { ...current, audioStacked: nextVal },
        },
        roadmap: updatedRoadmap,
      };
    });
  };

  const handleAddCustomTask = (title: string, time?: string) => {
    updateTodayLog((log) => ({
      ...log,
      customTasks: [
        ...log.customTasks,
        {
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title,
          time,
          completed: false,
        },
      ],
    }));
  };

  const handleToggleCustomTask = (id: string) => {
    updateTodayLog((log) => ({
      ...log,
      customTasks: log.customTasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t,
      ),
    }));
  };

  const handleDeleteCustomTask = (id: string) => {
    updateTodayLog((log) => ({
      ...log,
      customTasks: log.customTasks.filter((t) => t.id !== id),
    }));
  };

  // SOS handlers
  const handleLogDriftCheck = (entry: Omit<DriftCheckEntry, 'id' | 'timestamp'>) => {
    setState((prev) => ({
      ...prev,
      driftLogs: [
        {
          ...entry,
          id: `drift-${Date.now()}`,
          timestamp: new Date().toISOString(),
        },
        ...prev.driftLogs,
      ].slice(0, 100),
    }));
  };

  const handleAddPlanLock = (thought: string) => {
    const now = new Date();
    const unlock = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    setState((prev) => ({
      ...prev,
      planLocks: [
        {
          id: `lock-${Date.now()}`,
          thought,
          createdAt: now.toISOString(),
          unlockAt: unlock.toISOString(),
        },
        ...prev.planLocks,
      ],
    }));
  };

  const handleDeletePlanLock = (id: string) => {
    setState((prev) => ({
      ...prev,
      planLocks: prev.planLocks.filter((l) => l.id !== id),
    }));
  };

  // Roadmap & Quest handlers
  const handleToggleMilestone = (phaseId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((phase) =>
        phase.id !== phaseId
          ? phase
          : {
              ...phase,
              milestones: phase.milestones.map((m) =>
                m.id !== milestoneId ? m : { ...m, completed: !m.completed },
              ),
            },
      ),
    }));
  };

  const handleUpdateCounter = (phaseId: string, milestoneId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((phase) =>
        phase.id !== phaseId
          ? phase
          : {
              ...phase,
              milestones: phase.milestones.map((m) => {
                if (m.id !== milestoneId || !m.counter) return m;
                const nextCurrent = Math.max(0, m.counter.current + delta);
                const autoComplete = nextCurrent >= m.counter.target ? true : m.completed;
                return {
                  ...m,
                  completed: autoComplete,
                  counter: { ...m.counter, current: nextCurrent },
                };
              }),
            },
      ),
    }));
  };

  const handleUpdatePhaseStatus = (phaseId: string, status: TrafficLight) => {
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((phase) =>
        phase.id !== phaseId ? phase : { ...phase, trafficLight: status },
      ),
    }));
  };

  const handleUpdateMainQuest = (id: 'work' | 'life', patch: Partial<MainQuest>) => {
    setState((prev) => ({
      ...prev,
      quests: {
        ...prev.quests,
        mainQuests: prev.quests.mainQuests.map((q) => (q.id === id ? { ...q, ...patch } : q)),
      },
    }));
  };

  const handleToggleSideQuest = (id: string) => {
    setState((prev) => ({
      ...prev,
      quests: {
        ...prev.quests,
        sideQuests: prev.quests.sideQuests.map((sq) =>
          sq.id === id ? { ...sq, done: !sq.done } : sq,
        ),
      },
    }));
  };

  // Weekly Scorecard & Wheel of Life handlers
  const handleUpdateScorecard = (weekKey: string, patch: Partial<WeeklyScorecard>) => {
    setState((prev) => {
      const current = getOrCreateWeeklyScorecard(prev, weekKey);
      return {
        ...prev,
        weeklyScorecards: {
          ...prev.weeklyScorecards,
          [weekKey]: {
            ...current,
            ...patch,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleUpdateWheel = (key: keyof WheelOfLife, value: number) => {
    setState((prev) => ({
      ...prev,
      wheelOfLife: {
        ...prev.wheelOfLife,
        [key]: value,
      },
    }));
  };

  // Daily Expenses handlers
  const handleAddExpense = (entry: Omit<ExpenseEntry, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      expenses: [
        {
          ...entry,
          id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          createdAt: new Date().toISOString(),
        },
        ...prev.expenses,
      ],
    }));
    setExpenseToast(`Added ${formatINR(entry.amount)} · ${entry.mode.toUpperCase()}`);
    window.setTimeout(() => setExpenseToast(null), 2200);
  };

  const todayExpenseTotal = useMemo(
    () => state.expenses.filter((e) => e.date === todayKey).reduce((s, e) => s + e.amount, 0),
    [state.expenses, todayKey],
  );

  const handleDeleteExpense = (id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  // Smooth circular radial wipe when switching Light <-> Dark <-> System
  const handleChangeTheme = (theme: ThemeMode, origin?: { x: number; y: number }) => {
    if (theme === state.settings.theme) return;

    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const currentIsLight = root.classList.contains('light');
    const nextIsLight = theme === 'light' || (theme === 'system' && media.matches);

    const updateState = () => {
      applyThemeClasses(theme);
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, theme },
      }));
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    // If same visual polarity (e.g., Light -> System while OS is light) or unsupported, update cleanly
    if (currentIsLight === nextIsLight || reduceMotion || !docWithVT.startViewTransition) {
      if (currentIsLight !== nextIsLight && !reduceMotion) {
        root.classList.add('theme-fallback-fade');
        updateState();
        window.setTimeout(() => root.classList.remove('theme-fallback-fade'), 360);
      } else {
        updateState();
      }
      return;
    }

    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? window.innerHeight / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    // Freeze individual element transitions for crisp, lag-free snapshot capture
    root.classList.add('theme-snapshotting');

    const transition = docWithVT.startViewTransition(() => {
      flushSync(() => {
        applyThemeClasses(theme);
        setState((prev) => ({
          ...prev,
          settings: { ...prev.settings, theme },
        }));
      });
    });

    transition.ready
      .then(() => {
        const anim = root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 420,
            easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
            fill: 'forwards',
            pseudoElement: '::view-transition-new(root)',
          },
        );
        return anim.finished;
      })
      .catch(() => {
        // Silently ignore aborted view transitions (e.g. rapid double-tap)
      })
      .finally(() => {
        root.classList.remove('theme-snapshotting');
      });

    transition.finished
      .catch(() => {})
      .finally(() => {
        root.classList.remove('theme-snapshotting');
      });
  };

  const handleChangeSleepTier = (sleepTier: SleepTier) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, sleepTier },
    }));
  };

  const handleExport = () => exportStateAsJson(state);

  const handleImport = async (file: File): Promise<{ ok: boolean; message: string }> => {
    try {
      const text = await file.text();
      const result = parseImportedJson(text);
      if (!result.ok) {
        return { ok: false, message: result.error };
      }
      setState(result.state);
      return { ok: true, message: 'Backup restored successfully.' };
    } catch {
      return { ok: false, message: 'Could not read the selected file.' };
    }
  };

  const handleReset = () => {
    const fresh = resetState();
    setState(fresh);
  };

  return (
    <div className="relative min-h-dvh w-full">
      <AmbientBackground isSosActive={activeTab === 'sos'} />

      <main className="safe-top safe-bottom-scroll relative z-10 mx-auto w-full max-w-[480px] overflow-x-clip px-4">
        <div
          key={activeTab}
          className={navDir === 'forward' ? 'tab-enter-forward' : 'tab-enter-back'}
        >
        {activeTab === 'today' && (
          <TodayTab
            log={todayLog}
            streakDetails={streakDetails}
            sleepTier={state.settings.sleepTier ?? 'silver'}
            missedYesterday={missedYesterday}
            expenses={state.expenses}
            onChangeDayType={handleChangeDayType}
            onToggleRoutine={handleToggleRoutine}
            onTogglePostTravel={handleTogglePostTravel}
            onUpdateManifesto={handleUpdateManifesto}
            onToggleAudioStacked={handleToggleAudioStacked}
            onAddCustomTask={handleAddCustomTask}
            onToggleCustomTask={handleToggleCustomTask}
            onDeleteCustomTask={handleDeleteCustomTask}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
            onOpenStreak={() => setStreakSheetOpen(true)}
            onOpenSos={() => handleSelectTab('sos')}
          />
        )}

        {activeTab === 'sos' && (
          <SosTab
            missedYesterday={missedYesterday}
            planLocks={state.planLocks}
            driftLogs={state.driftLogs}
            onLogDriftCheck={handleLogDriftCheck}
            onAddPlanLock={handleAddPlanLock}
            onDeletePlanLock={handleDeletePlanLock}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapTab
            phases={state.roadmap}
            quests={state.quests}
            onToggleMilestone={handleToggleMilestone}
            onUpdateCounter={handleUpdateCounter}
            onUpdatePhaseStatus={handleUpdatePhaseStatus}
            onUpdateMainQuest={handleUpdateMainQuest}
            onToggleSideQuest={handleToggleSideQuest}
          />
        )}

        {activeTab === 'weekly' && (
          <WeeklyTab
            scorecards={state.weeklyScorecards}
            wheelOfLife={state.wheelOfLife}
            expenses={state.expenses}
            onUpdateScorecard={handleUpdateScorecard}
            onUpdateWheel={handleUpdateWheel}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            state={state}
            onChangeTheme={handleChangeTheme}
            onChangeSleepTier={handleChangeSleepTier}
            onExport={handleExport}
            onImport={handleImport}
            onReset={handleReset}
          />
        )}
        </div>
      </main>

      {/* Floating Quick-Expense Action Button (aligned to app column) */}
      <div
        className="pointer-events-none fixed right-0 left-0 z-30 mx-auto max-w-[480px] px-4"
        style={{ bottom: 'calc(max(env(safe-area-inset-bottom), 10px) + 84px)' }}
      >
        <div className="flex items-end justify-end">
          <button
            type="button"
            onClick={() => setExpenseSheetOpen(true)}
            aria-label="Quick add expense"
            className="paper-btn-primary fab-elevation spring-tap pointer-events-auto relative flex h-14 w-14 items-center justify-center rounded-2xl"
          >
            <IndianRupee className="h-5 w-5" strokeWidth={2.3} />
            <span
              className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[11px] font-bold leading-none"
              style={{
                backgroundColor: 'var(--btn-primary-text)',
                color: 'var(--btn-primary-bg)',
              }}
              aria-hidden="true"
            >
              +
            </span>
          </button>
        </div>
      </div>

      {/* Confirmation Toast */}
      {expenseToast && (
        <div
          role="status"
          className="m3-toast fixed left-1/2 z-50 rounded-full bg-[var(--bg-text)] px-4 py-2 text-[12.5px] font-medium text-[var(--bg-base)] shadow-lg"
          style={{ bottom: 'calc(max(env(safe-area-inset-bottom), 10px) + 92px)' }}
        >
          {expenseToast}
        </div>
      )}

      {/* Streak Details Bottom Sheet */}
      <StreakSheet
        open={streakSheetOpen}
        details={streakDetails}
        onClose={() => setStreakSheetOpen(false)}
      />

      {/* Quick Expense Bottom Sheet */}
      <QuickExpenseSheet
        open={expenseSheetOpen}
        todayKey={todayKey}
        todayTotal={todayExpenseTotal}
        onClose={() => setExpenseSheetOpen(false)}
        onAddExpense={handleAddExpense}
      />

      <TabBar
        activeTab={activeTab}
        onSelect={handleSelectTab}
        hasSosAlert={missedYesterday.missed}
        hasActiveLock={hasActiveLock}
      />
    </div>
  );
}

export default App;
