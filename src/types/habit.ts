export type HabitGroup = 'morning' | 'day' | 'evening' | 'anytime';

export type CheckValue = 0 | 0.5 | 1;

export interface HabitValue {
  e: string;
  n: string;
  o: number;
  g?: HabitGroup;
}

export interface ItemRecord {
  v: HabitValue | number | null;
  t: number;
  d: string;
}

export type ItemsMap = Record<string, ItemRecord>;

export interface Habit {
  id: string;
  emoji: string;
  name: string;
  order: number;
  group: HabitGroup;
}

export interface SyncConfig {
  token: string;
  gistId: string;
  last: number;
}

export type SyncStatusState = 'off' | 'pending' | 'syncing' | 'ok' | 'offline' | 'error';

export interface SyncStatus {
  state: SyncStatusState;
  msg: string;
}

export type LayoutPref = 'auto' | 'phone' | 'desktop';
export type MobileTab = 'day' | 'month' | 'stats';
export type ThemeMode = 'blue' | 'black' | 'white';

export interface WellnessSummary {
  avgSleep: number | null;
  sleepDays: number;
  avgMood: number | null;
  moodDays: number;
  bestStreak: number;
  perfectDays: number;
  sleepInsight: string;
}

export interface HabitStats {
  monthScore: number;
  streak: number;
}

export interface WeekSegment {
  start: number;
  end: number;
  pct: number;
}

export interface MonthStats {
  habits: Habit[];
  ym: string;
  days: number;
  elapsedDays: number;
  done: number;
  elapsedTotal: number;
  fullMonthTotal: number;
  pct: number;
  daily: number[];
  weeks: WeekSegment[];
  habitStats: Record<string, HabitStats>;
}

export interface LegacyBackup {
  habits: Array<{ id: string; emoji: string; name: string; group?: HabitGroup }>;
  data: Record<
    string,
    {
      checks: Record<string, boolean | number>;
      mood: Record<string, number>;
      sleep: Record<string, number>;
    }
  >;
  view?: { year: number; month: number };
}
