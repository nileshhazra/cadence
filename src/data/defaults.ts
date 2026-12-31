import type { DayType, QuestsState, RoadmapPhase, SleepTier, WheelOfLife } from '../types';

export const DEFAULT_ROUTINES: Record<DayType, import('../types').RoutineItem[]> = {
  office: [
    {
      id: 'off-wake',
      time: '6:30 AM',
      title: 'Water, sunlight & breathe',
      subtitle: '5 quiet minutes before phone',
      icon: 'sun',
    },
    {
      id: 'off-gym',
      time: '7:00 AM',
      title: 'Gym workout & shower',
      subtitle: 'Strength or cardio session',
      reentryTitle: '20-min light gym',
      reentrySubtitle: 'Post-travel easy pace',
      isCore: true,
      icon: 'dumbbell',
    },
    {
      id: 'off-breakfast',
      time: '8:30 AM',
      title: 'Balanced breakfast',
      subtitle: '20m Databricks audio on commute',
      icon: 'headphones',
    },
    {
      id: 'off-work',
      time: '10:30 AM',
      title: 'Office deep work',
      subtitle: 'Include 1 colleague coffee chat',
      isCore: true,
      icon: 'briefcase',
    },
    {
      id: 'off-evening',
      time: '8:00 PM',
      title: 'Dinner & family call',
      subtitle: 'Check in with family or a friend',
      icon: 'phone',
    },
    {
      id: 'off-winddown',
      time: '9:45 PM',
      title: 'Shower & read a book',
      subtitle: 'Phone away for the night',
      isCore: true,
      icon: 'moon',
    },
  ],
  wfh: [
    {
      id: 'wfh-wake',
      time: '6:30 AM',
      title: 'Water, sunlight & breathe',
      subtitle: '5 quiet minutes before phone',
      icon: 'sun',
    },
    {
      id: 'wfh-swim',
      time: '7:00 AM',
      title: 'Swimming & shower',
      subtitle: 'Easy laps for focus & energy',
      reentryTitle: '20-min easy swim',
      reentrySubtitle: 'Post-travel light session',
      isCore: true,
      icon: 'waves',
    },
    {
      id: 'wfh-study',
      time: '8:30 AM',
      title: 'Breakfast & No-AI coding',
      subtitle: '45m Python, SQL & PySpark',
      isCore: true,
      icon: 'code',
    },
    {
      id: 'wfh-work',
      time: '10:30 AM',
      title: 'WFH deep work',
      subtitle: 'Focused blocks at ergonomic desk',
      icon: 'briefcase',
    },
    {
      id: 'wfh-evening',
      time: '8:00 PM',
      title: 'Dinner & family call',
      subtitle: '20m podcast while unwinding',
      icon: 'headphones',
    },
    {
      id: 'wfh-winddown',
      time: '9:45 PM',
      title: 'Shower & read a book',
      subtitle: 'Phone away for the night',
      isCore: true,
      icon: 'moon',
    },
  ],
  weekend: [
    {
      id: 'wkd-wake',
      time: '7:30 AM',
      title: 'Sunlight walk & breakfast',
      subtitle: 'Slow start, no scrolling',
      icon: 'sun',
    },
    {
      id: 'wkd-morning',
      time: 'Morning',
      title: 'Long swim & cert lab',
      subtitle: '2 hrs Databricks & AI practice',
      reentryTitle: '20-min walk & light read',
      reentrySubtitle: 'Post-travel easy pace',
      isCore: true,
      icon: 'code',
    },
    {
      id: 'wkd-afternoon',
      time: 'Afternoon',
      title: 'Friends, hobbies & rest',
      subtitle: 'Guilt-free planned downtime',
      icon: 'sparkles',
    },
    {
      id: 'wkd-checkin',
      time: 'Sun 8 PM',
      title: 'Weekly review & SIP check',
      subtitle: '15m reset in the Weekly tab',
      icon: 'wallet',
    },
    {
      id: 'wkd-winddown',
      time: '9:45 PM',
      title: 'Phone away & paper book',
      subtitle: 'Quiet reset for Monday',
      isCore: true,
      icon: 'book',
    },
  ],
};

export const DEFAULT_QUESTS: QuestsState = {
  quarterLabel: 'Q1 2027 · Jan – Mar',
  mainQuests: [
    {
      id: 'work',
      domain: 'Work',
      title: 'Databricks DE Assoc + GenAI Associate & 40 No-AI Reps',
      because:
        'Stacking Databricks Data Eng + Generative AI puts me cleanly in senior Lakehouse + AI Architect territory.',
      verifiableActions:
        'A) 45 min No-AI PySpark/SQL on WFH mornings · B) 2 hr Databricks cert lab every Saturday · C) Book DE Associate by Feb 28.',
      excitingBecause:
        'Building production RAG, Vector Search & Unity Catalog pipelines end to end is rare, high-leverage skill.',
      accountability:
        'Sunday traffic-light check, progress counters here, and one internal Databricks + AI demo.',
      status: 'green',
    },
    {
      id: 'life',
      domain: 'Life',
      title: 'Energy OS: 4+ Workouts & Phone-Free 9:45 PM',
      because: 'Sleep, strength, and calm focus carry every ambition.',
      verifiableActions:
        'A) 6-month Gym/Swim pass · B) 4+ workouts weekly · C) Phone charged away by 9:45 PM.',
      excitingBecause: 'Waking clear-headed at 6:30 AM makes hard days feel light.',
      accountability: '20-min post-travel floor rule and 2 fixed family calls each week.',
      status: 'green',
    },
  ],
  sideQuests: [
    { id: 'sq-1', text: 'Listen & learn 20 min/day (commute or chores)', area: 'Work', done: false },
    { id: 'sq-2', text: '1 thoughtful question/wk in client calls', area: 'Work', done: false },
    { id: 'sq-3', text: 'Upgrade ergonomic WFH desk & chair', area: 'Life', done: false },
  ],
  maintenance: ['Payday SIP autopilot', '2 family calls / wk', 'Balanced breakfasts'],
};

export const DEFAULT_WHEEL: WheelOfLife = {
  mission: 6,
  money: 6,
  growth: 7,
  body: 6,
  mind: 7,
  heart: 7,
  romantic: 6,
  family: 7,
  friends: 6,
  joy: 6,
};

export const DEFAULT_ROADMAP: RoadmapPhase[] = [
  {
    id: 'phase-1',
    label: 'Months 1–2',
    months: 'Jan – Feb',
    subtitle: 'Databricks Foundation',
    accent: 'indigo',
    trafficLight: 'green',
    milestones: [
      {
        id: 'm1-noai',
        title: '40+ timed No-AI Python, SQL & PySpark problems',
        detail: 'Raw problem-solving without autocomplete.',
        completed: false,
        counter: { current: 0, target: 40, unit: 'problems', step: 1 },
      },
      {
        id: 'm1-dbx-de-assoc',
        title: 'Pass Databricks Data Engineer Associate',
        detail: 'Delta Lake, Lakeflow pipelines, Auto Loader & Unity Catalog fundamentals.',
        completed: false,
      },
      {
        id: 'm1-audio',
        title: 'Listen & learn · 20 min/day',
        detail: 'Databricks Lakehouse, RAG, PySpark & system design on commutes or chores.',
        completed: false,
        counter: { current: 0, target: 60, unit: 'sessions', step: 1 },
      },
      {
        id: 'm1-gear',
        title: '6-month Gym/Swim pass & WFH desk setup',
        detail: 'Commit once — remove daily friction.',
        completed: false,
      },
      {
        id: 'm1-vis',
        title: '1 sharp question/wk + junior check-in',
        detail: 'Quiet, consistent senior visibility.',
        completed: false,
        counter: { current: 0, target: 8, unit: 'weeks', step: 1 },
      },
    ],
  },
  {
    id: 'phase-2',
    label: 'Months 3–4',
    months: 'Mar – Apr',
    subtitle: 'Databricks GenAI & ML Certs',
    accent: 'teal',
    trafficLight: 'green',
    milestones: [
      {
        id: 'm2-dbx-genai',
        title: 'Pass Databricks Generative AI Engineer Associate',
        detail: 'Databricks RAG, Vector Search, MLflow evals, Model Serving & ai_query().',
        completed: false,
      },
      {
        id: 'm2-rag-proj',
        title: 'Pass Databricks Machine Learning Associate',
        detail: 'Bonus cert: MLflow, Feature Store, AutoML & model deployment on Databricks.',
        completed: false,
      },
      {
        id: 'm2-mocks',
        title: '2 timed PySpark / GenAI mock rounds',
        detail: 'Simulate senior live-coding & architecture interviews.',
        completed: false,
        counter: { current: 0, target: 2, unit: 'mocks', step: 1 },
      },
      {
        id: 'm2-demo',
        title: 'Deliver 1 internal Databricks + AI demo',
        detail: 'Short 10-min walkthrough showing business impact.',
        completed: false,
      },
    ],
  },
  {
    id: 'phase-3',
    label: 'Months 5–6',
    months: 'May – Jun',
    subtitle: 'Pro Cert & Senior Roles',
    accent: 'sky',
    trafficLight: 'green',
    milestones: [
      {
        id: 'm3-dbx-pro',
        title: 'Pass Databricks Data Engineer Professional',
        detail: 'Cost/perf tuning, DABs CI/CD, Delta Sharing & enterprise Unity Catalog.',
        completed: false,
      },
      {
        id: 'm3-sysdesign',
        title: 'Lakehouse & AI System Design mastery',
        detail: 'Medallion, CDC/SCD2, Vector Search latency, guardrails & FinOps.',
        completed: false,
      },
      {
        id: 'm3-brand',
        title: 'Refresh Resume & LinkedIn with 3 Databricks certs',
        detail: 'Lead with DE Assoc, GenAI Assoc, DE Pro & quantified impact.',
        completed: false,
      },
      {
        id: 'm3-leader',
        title: 'Candid 1-on-1 with a senior leader',
        detail: 'Map internal Lead / Architect path before external loops.',
        completed: false,
      },
      {
        id: 'm3-interviews',
        title: '5–8 real interviews (₹28–35+ LPA)',
        detail: 'Senior Databricks Data & GenAI Platform roles.',
        completed: false,
        counter: { current: 0, target: 8, unit: 'interviews', step: 1 },
      },
    ],
  },
];

export const SOS_PRESETS = [
  { id: 'ignite5', minutes: 5, label: '5 min · Start anything', tag: '5-Min Rule' },
  { id: 'code', minutes: 10, label: '10 min · One query or prompt test', tag: 'No AI' },
  { id: 'gym', minutes: 15, label: '15 min · Just show up at gym / pool', tag: 'Move' },
  { id: 'read', minutes: 10, label: '10 min · Read 5 pages', tag: 'Reset' },
];

export const SLEEP_TIER_INFO: Record<
  SleepTier,
  { label: string; rule: string; badge: string }
> = {
  gold: {
    label: 'Gold',
    rule: 'Phone in another room',
    badge: 'Best',
  },
  silver: {
    label: 'Silver',
    rule: 'Phone across the room',
    badge: 'Default',
  },
  bronze: {
    label: 'Bronze',
    rule: 'Social apps blocked at 9:45',
    badge: 'Starter',
  },
};

export const GUARDRAILS = [
  {
    id: 'g-quests',
    title: '1 Work + 1 Life Main Quest',
    detail: '90-day focus beats annual wishlists.',
  },
  {
    id: 'g-payday',
    title: 'Payday Autopilot',
    detail: 'Automate SIPs & savings before spending.',
  },
  {
    id: 'g-audio',
    title: 'Listen & learn · 20 min/day',
    detail: 'Commutes & chores compound to ~120 hrs/yr.',
  },
  {
    id: 'g-sos',
    title: 'Standing Order Socials',
    detail: '2 fixed family calls weekly — zero friction.',
  },
  {
    id: 'g-membership',
    title: 'No monthly passes',
    detail: '6-month Gym/Swim commitments only.',
  },
  {
    id: 'g-travel',
    title: 'Post-travel 20-min rule',
    detail: 'Shrink the workout, keep the chain alive.',
  },
  {
    id: 'g-lock',
    title: '7-day doubt lock',
    detail: 'Never rewrite your plan on a tired evening.',
  },
];

export const DAY_TYPE_META: Record<
  DayType,
  { label: string; short: string; schedule: string; badge: string }
> = {
  office: {
    label: 'Office Day',
    short: 'Office',
    schedule: '10:30 – 7:30',
    badge: '3×/wk',
  },
  wfh: {
    label: 'Home Day',
    short: 'Home',
    schedule: '10:30 – 7:30',
    badge: '2×/wk',
  },
  weekend: {
    label: 'Weekend',
    short: 'Weekend',
    schedule: 'Flexible',
    badge: 'Sat–Sun',
  },
};

export const WHEEL_META: Array<{
  key: keyof WheelOfLife;
  label: string;
  group: 'Work' | 'Health' | 'Relationships' | 'Joy';
}> = [
  { key: 'mission', label: 'Mission', group: 'Work' },
  { key: 'money', label: 'Money', group: 'Work' },
  { key: 'growth', label: 'Growth', group: 'Work' },
  { key: 'body', label: 'Body', group: 'Health' },
  { key: 'mind', label: 'Mind', group: 'Health' },
  { key: 'heart', label: 'Heart', group: 'Health' },
  { key: 'romantic', label: 'Romantic', group: 'Relationships' },
  { key: 'family', label: 'Family', group: 'Relationships' },
  { key: 'friends', label: 'Friends', group: 'Relationships' },
  { key: 'joy', label: 'Joy', group: 'Joy' },
];
