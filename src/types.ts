export type TabId = 'today' | 'sos' | 'roadmap' | 'weekly' | 'settings';

export type DayType = 'office' | 'wfh' | 'weekend';

export type ThemeMode = 'dark' | 'light' | 'system';

export type TrafficLight = 'green' | 'yellow' | 'red';

export type SleepTier = 'gold' | 'silver' | 'bronze';

export interface RoutineItem {
  id: string;
  time: string;
  title: string;
  subtitle?: string;
  isCore?: boolean;
  reentryTitle?: string;
  reentrySubtitle?: string;
  badge?: string;
  icon:
    | 'sun'
    | 'dumbbell'
    | 'waves'
    | 'utensils'
    | 'briefcase'
    | 'code'
    | 'phone'
    | 'moon'
    | 'book'
    | 'sparkles'
    | 'check'
    | 'wallet'
    | 'headphones';
}

export interface CustomTask {
  id: string;
  title: string;
  time?: string;
  completed: boolean;
}

export interface MorningManifesto {
  mit: string; // Most Important Thing / Today's Adventure
  scheduledInCalendar: boolean;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  dayType: DayType;
  completedIds: string[];
  customTasks: CustomTask[];
  postTravelMode: boolean;
  manifesto?: MorningManifesto;
  audioStacked?: boolean; // 20-min Audio Stacking (commute/chores/walk)
  audioStackNote?: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  detail: string;
  completed: boolean;
  counter?: {
    current: number;
    target: number;
    unit: string;
    step?: number;
  };
}

export interface RoadmapPhase {
  id: string;
  label: string;
  months: string;
  subtitle: string;
  accent: 'indigo' | 'teal' | 'sky';
  trafficLight?: TrafficLight;
  milestones: RoadmapMilestone[];
}

export interface MainQuest {
  id: 'work' | 'life';
  domain: 'Work' | 'Life';
  title: string;
  because: string; // Why single most important
  verifiableActions: string; // A, B, C objectively verifiable
  excitingBecause: string; // Autonomous motivation
  accountability: string; // Buddy, tracking & reminders
  status: TrafficLight;
}

export interface QuestsState {
  quarterLabel: string; // e.g., "Q1 2027 · Jan 1 – Mar 31"
  mainQuests: MainQuest[];
  sideQuests: { id: string; text: string; area: 'Work' | 'Life'; done: boolean }[];
  maintenance: string[];
}

export interface WheelOfLife {
  mission: number;
  money: number;
  growth: number;
  body: number;
  mind: number;
  heart: number;
  romantic: number;
  family: number;
  friends: number;
  joy: number;
}

export interface PlanLockEntry {
  id: string;
  thought: string;
  createdAt: string; // ISO
  unlockAt: string; // ISO (+7 days)
}

export interface DriftCheckEntry {
  id: string;
  timestamp: string; // ISO
  plannedRest: boolean;
  beforeUncomfortable: boolean;
  feelLighter: boolean;
  verdict: 'rest' | 'avoidance';
}

export interface WeeklyScorecard {
  weekKey: string; // ISO Monday YYYY-MM-DD
  label: string;
  workouts: number; // 0-5
  codingSessions: number; // 0-4
  sleepReadingNights: number; // 0-7
  connectionDone: boolean;
  financeCheckDone: boolean;
  headspace: number; // 1-10
  reflection: string;
  // Video 1 & 2 upgrades
  trafficLight?: TrafficLight;
  wins?: [string, string];
  improve?: string;
  topPriorities?: [string, string, string];
  updatedAt: string; // ISO
}

export interface AppSettings {
  theme: ThemeMode;
  postTravelGlobal: boolean;
  sleepTier: SleepTier;
  bannerDismissedDate?: string;
}

export type PaymentMode = 'upi' | 'card' | 'cash';

export type ExpenseCategory =
  | 'Food'
  | 'Travel'
  | 'Bills'
  | 'Shopping'
  | 'Health'
  | 'Fun'
  | 'Learning'
  | 'Other';

export interface ExpenseEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  note: string;
  mode: PaymentMode;
  category: ExpenseCategory;
  createdAt: string; // ISO
}

export interface CadenceState {
  schemaVersion: number;
  dailyLogs: Record<string, DailyLog>;
  roadmap: RoadmapPhase[];
  quests: QuestsState;
  wheelOfLife: WheelOfLife;
  planLocks: PlanLockEntry[];
  driftLogs: DriftCheckEntry[];
  weeklyScorecards: Record<string, WeeklyScorecard>;
  expenses: ExpenseEntry[];
  settings: AppSettings;
  lastUpdated: string;
}
