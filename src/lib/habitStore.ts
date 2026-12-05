import type {
  CheckValue,
  Habit,
  HabitGroup,
  HabitStats,
  HabitValue,
  ItemRecord,
  ItemsMap,
  LegacyBackup,
  MonthStats,
  WeekSegment,
  WellnessSummary,
} from '../types/habit';

export const APP_VERSION = '2.0.0';

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const DOW_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
export const DOW_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const MOOD_NAMES = ['', 'Very low', 'Low', 'Okay', 'Good', 'Great'];

export const GROUP_META: Record<
  HabitGroup,
  { label: string; dotClass: string; textClass: string }
> = {
  morning: { label: 'Morning', dotClass: 'bg-sky-400', textClass: 'text-sky-300' },
  day: { label: 'Daytime', dotClass: 'bg-emerald-400', textClass: 'text-emerald-300' },
  evening: { label: 'Evening', dotClass: 'bg-amber-400', textClass: 'text-amber-300' },
  anytime: { label: 'Anytime', dotClass: 'bg-slate-400', textClass: 'text-slate-400' },
};

export const GROUP_ORDER: HabitGroup[] = ['morning', 'day', 'evening', 'anytime'];

export const LS_KEYS = {
  doc: 'ht2-doc',
  sync: 'ht2-sync',
  layout: 'ht2-layout',
  device: 'ht2-device',
  theme: 'ht2-theme',
};

export interface PresetHabitDef {
  key: string;
  emoji: string;
  name: string;
  group: HabitGroup;
  matchTokens: string[];
  reason: string;
}

export const RECOMMENDED_STACK: PresetHabitDef[] = [
  {
    key: 'pushups',
    emoji: '💪',
    name: 'Push-ups 30 | Squats 2x15',
    group: 'morning',
    matchTokens: ['push-up', 'pushup', 'squat', 'отжим'],
    reason: 'Already works consistently — quick 3-minute win.',
  },
  {
    key: 'nophone',
    emoji: '📵',
    name: 'No phone first 15 min',
    group: 'morning',
    matchTokens: ['no phone', 'phone'],
    reason: 'Lowered from 30 to 15 min so mornings start cleaner.',
  },
  {
    key: 'shower',
    emoji: '🚿',
    name: 'Shower (5 min + audio)',
    group: 'morning',
    matchTokens: ['shower', 'душ'],
    reason: 'Kept as a daily challenge — pair with a podcast or music.',
  },
  {
    key: 'water',
    emoji: '💧',
    name: 'Water 1.5L+',
    group: 'day',
    matchTokens: ['water', 'вода'],
    reason: 'Softened from 2L to 1.5L+ so busy days still count.',
  },
  {
    key: 'meals',
    emoji: '🍽️',
    name: '3 solid meals',
    group: 'day',
    matchTokens: ['meal', 'food', 'eat', 'питани', 'прием'],
    reason: 'Core habit for energy and steady weight gain.',
  },
  {
    key: 'read',
    emoji: '📖',
    name: 'Goggins: 5 pages',
    group: 'evening',
    matchTokens: ['read', 'page', 'goggins', 'book', 'learning', 'книг'],
    reason: 'Merged duplicate reading rows and lowered threshold to 5 pages.',
  },
  {
    key: 'sleep',
    emoji: '😴',
    name: 'In bed by 23:30',
    group: 'evening',
    matchTokens: ['in bed', '23:30', '23:00', 'sleep', 'сон'],
    reason: 'Single sleep anchor — stabilizes wake-up time naturally.',
  },
];

export const pad2 = (n: number) => String(n).padStart(2, '0');
export const ymKey = (y: number, m: number) => `${y}-${pad2(m + 1)}`;
export const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
export const dowOf = (y: number, m: number, d: number) => new Date(y, m, d).getDay();
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function getToday() {
  const t = new Date();
  return { y: t.getFullYear(), m: t.getMonth(), d: t.getDate() };
}

export function lsGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function lsSet(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function lsJSON<T>(key: string, fallback: T): T {
  try {
    const raw = lsGet(key);
    if (raw == null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

export function getOrCreateDeviceId(): string {
  let id = lsGet(LS_KEYS.device);
  if (!id) {
    id = Math.random().toString(36).slice(2, 6);
    lsSet(LS_KEYS.device, id);
  }
  return id;
}

export function createDefaultItems(): ItemsMap {
  const out: ItemsMap = {};
  RECOMMENDED_STACK.forEach((h, i) => {
    out[`h:h${i}`] = {
      v: { e: h.emoji, n: h.name, o: i, g: h.group },
      t: 1,
      d: 'init',
    };
  });
  return out;
}

export function sanitizeItems(src: unknown): ItemsMap {
  const out: ItemsMap = {};
  if (!src || typeof src !== 'object') return out;
  const obj = src as Record<string, unknown>;
  for (const k in obj) {
    const rec = obj[k] as Partial<ItemRecord> | undefined;
    if (rec && typeof rec === 'object' && Number.isFinite(rec.t) && /^[hcms]:/.test(k)) {
      out[k] = {
        v: rec.v === undefined ? null : (rec.v as ItemRecord['v']),
        t: Number(rec.t),
        d: String(rec.d || ''),
      };
    }
  }
  return out;
}

export function loadLocalItems(): ItemsMap {
  const doc = lsJSON<{ v?: number; items?: unknown } | null>(LS_KEYS.doc, null);
  if (doc && doc.items && typeof doc.items === 'object') {
    return sanitizeItems(doc.items);
  }
  return createDefaultItems();
}

export function persistLocalItems(items: ItemsMap): boolean {
  return lsSet(LS_KEYS.doc, JSON.stringify({ v: 2, items }));
}

export function getMaxTs(items: ItemsMap): number {
  let maxT = 0;
  for (const k in items) {
    if (items[k].t > maxT) maxT = items[k].t;
  }
  return maxT;
}

export function tombValue(k: string): null | 0 {
  return k[0] === 'h' || k[0] === 's' ? null : 0;
}

function inferGroup(name: string, explicit?: HabitGroup): HabitGroup {
  if (explicit && GROUP_ORDER.includes(explicit)) return explicit;
  const low = name.toLowerCase();
  if (/wake|up by|morning|push-up|squat|no phone|shower|cold/.test(low)) return 'morning';
  if (/bed|sleep|23:|22:|plan tomorrow|journal|read|page|goggins|meditat/.test(low)) return 'evening';
  if (/meal|water|lunch|work|english|study|pack/.test(low)) return 'day';
  return 'anytime';
}

export function extractHabits(items: ItemsMap): Habit[] {
  const out: Habit[] = [];
  for (const k in items) {
    if (!k.startsWith('h:')) continue;
    const v = items[k].v;
    if (v && typeof v === 'object') {
      const hv = v as HabitValue;
      const name = String(hv.n || '');
      out.push({
        id: k.slice(2),
        emoji: hv.e || '•',
        name,
        order: Number.isFinite(hv.o) ? hv.o : 0,
        group: inferGroup(name, hv.g),
      });
    }
  }
  out.sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
  return out;
}

export function getCheck(items: ItemsMap, ym: string, hid: string, d: number): CheckValue {
  const e = items[`c:${ym}:${hid}:${d}`];
  if (!e) return 0;
  if (e.v === 1) return 1;
  if (e.v === 0.5) return 0.5;
  return 0;
}

export function getMood(items: ItemsMap, ym: string, d: number): number {
  const e = items[`m:${ym}:${d}`];
  return e && typeof e.v === 'number' && e.v > 0 ? e.v : 0;
}

export function getSleep(items: ItemsMap, ym: string, d: number): number | null {
  const e = items[`s:${ym}:${d}`];
  return e && typeof e.v === 'number' ? e.v : null;
}

export function computeWeekBounds(y: number, m: number): Array<[number, number]> {
  const days = daysInMonth(y, m);
  const out: Array<[number, number]> = [];
  for (let s = 1; s <= days; ) {
    const len = Math.min(7 - dowOf(y, m, s), days - s + 1);
    out.push([s, s + len - 1]);
    s += len;
  }
  return out;
}

function computeHabitStreak(items: ItemsMap, hid: string, refY: number, refM: number, refD: number): number {
  // Count consecutive days ending at today (or yesterday if today isn't logged yet)
  const cursor = new Date(refY, refM, refD);
  const todayVal = getCheck(items, ymKey(refY, refM), hid, refD);
  if (todayVal === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  for (let i = 0; i < 120; i++) {
    const cy = cursor.getFullYear();
    const cm = cursor.getMonth();
    const cd = cursor.getDate();
    if (getCheck(items, ymKey(cy, cm), hid, cd) >= 0.5) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function computeMonthStats(items: ItemsMap, y: number, m: number): MonthStats {
  const habits = extractHabits(items);
  const ym = ymKey(y, m);
  const days = daysInMonth(y, m);
  const now = getToday();
  const isCurrentMonth = now.y === y && now.m === m;
  const isFutureMonth = y > now.y || (y === now.y && m > now.m);
  const elapsedDays = isCurrentMonth ? now.d : isFutureMonth ? 0 : days;

  let done = 0;
  const daily: number[] = [];
  for (let d = 1; d <= days; d++) {
    let daySum = 0;
    for (const h of habits) {
      daySum += getCheck(items, ym, h.id, d);
    }
    done += daySum;
    daily.push(habits.length ? (daySum / habits.length) * 100 : 0);
  }

  const weeks: WeekSegment[] = computeWeekBounds(y, m).map(([start, end]) => {
    const activeEnd = isCurrentMonth ? Math.min(end, now.d) : isFutureMonth ? 0 : end;
    const activeSpan = activeEnd >= start ? activeEnd - start + 1 : 0;
    let sum = 0;
    for (let d = start; d <= end; d++) {
      for (const h of habits) {
        sum += getCheck(items, ym, h.id, d);
      }
    }
    const denom = activeSpan * habits.length;
    return {
      start,
      end,
      pct: denom > 0 ? Math.round((sum / denom) * 100) : 0,
    };
  });

  const habitStats: Record<string, HabitStats> = {};
  const streakRef = isCurrentMonth
    ? { y, m, d: now.d }
    : isFutureMonth
      ? { y, m, d: 1 }
      : { y, m, d: days };

  for (const h of habits) {
    let monthScore = 0;
    for (let d = 1; d <= days; d++) {
      monthScore += getCheck(items, ym, h.id, d);
    }
    habitStats[h.id] = {
      monthScore,
      streak: isFutureMonth ? 0 : computeHabitStreak(items, h.id, streakRef.y, streakRef.m, streakRef.d),
    };
  }

  const elapsedTotal = habits.length * elapsedDays;
  const fullMonthTotal = habits.length * days;
  const pct = elapsedTotal > 0 ? Math.min(100, Math.round((done / elapsedTotal) * 100)) : 0;

  return {
    habits,
    ym,
    days,
    elapsedDays,
    done: Math.round(done * 10) / 10,
    elapsedTotal,
    fullMonthTotal,
    pct,
    daily,
    weeks,
    habitStats,
  };
}

export function computeWellnessSummary(
  items: ItemsMap,
  stats: MonthStats
): WellnessSummary {
  let sleepSum = 0;
  let sleepDays = 0;
  let moodSum = 0;
  let moodDays = 0;
  let goodSleepPctSum = 0;
  let goodSleepCount = 0;
  let lowSleepPctSum = 0;
  let lowSleepCount = 0;

  for (let d = 1; d <= stats.days; d++) {
    const sl = getSleep(items, stats.ym, d);
    if (sl !== null) {
      sleepSum += sl;
      sleepDays++;
      const dayPct = stats.daily[d - 1] ?? 0;
      if (sl >= 7) {
        goodSleepPctSum += dayPct;
        goodSleepCount++;
      } else {
        lowSleepPctSum += dayPct;
        lowSleepCount++;
      }
    }
    const md = getMood(items, stats.ym, d);
    if (md > 0) {
      moodSum += md;
      moodDays++;
    }
  }

  const avgSleep = sleepDays > 0 ? Math.round((sleepSum / sleepDays) * 10) / 10 : null;
  const avgMood = moodDays > 0 ? Math.round((moodSum / moodDays) * 10) / 10 : null;

  let bestStreak = 0;
  for (const h of stats.habits) {
    const s = stats.habitStats[h.id]?.streak ?? 0;
    if (s > bestStreak) bestStreak = s;
  }

  let perfectDays = 0;
  for (let d = 1; d <= stats.elapsedDays; d++) {
    if ((stats.daily[d - 1] ?? 0) >= 99.5) perfectDays++;
  }

  let sleepInsight = 'Log sleep hours to see how sleep affects your consistency.';
  if (goodSleepCount > 0 && lowSleepCount > 0) {
    const goodAvg = Math.round(goodSleepPctSum / goodSleepCount);
    const lowAvg = Math.round(lowSleepPctSum / lowSleepCount);
    sleepInsight = `7h+ sleep days: ${goodAvg}% habits vs ${lowAvg}% under 7h.`;
  } else if (avgSleep !== null) {
    sleepInsight =
      avgSleep >= 7
        ? `Solid ${avgSleep}h average sleep supporting your daily focus.`
        : `Average ${avgSleep}h sleep — aiming for 7h+ will boost daily energy.`;
  }

  return {
    avgSleep,
    sleepDays,
    avgMood,
    moodDays,
    bestStreak,
    perfectDays,
    sleepInsight,
  };
}

export function exportLegacyBackup(items: ItemsMap, view: { year: number; month: number }): LegacyBackup {
  const hs = extractHabits(items);
  const ids = new Set(hs.map((h) => h.id));
  const data: LegacyBackup['data'] = {};
  const slot = (ym: string) => data[ym] || (data[ym] = { checks: {}, mood: {}, sleep: {} });

  for (const k in items) {
    const e = items[k];
    if (e.v === 0 || e.v === null || e.v === undefined) continue;
    const p = k.split(':');
    if (p[0] === 'c' && ids.has(p[2])) {
      slot(p[1]).checks[`${p[2]}:${p[3]}`] = e.v === 0.5 ? 0.5 : true;
    } else if (p[0] === 'm' && typeof e.v === 'number') {
      slot(p[1]).mood[p[2]] = e.v;
    } else if (p[0] === 's' && typeof e.v === 'number') {
      slot(p[1]).sleep[p[2]] = e.v;
    }
  }

  return {
    habits: hs.map((h) => ({ id: h.id, emoji: h.emoji, name: h.name, group: h.group })),
    data,
    view: { year: view.year, month: view.month },
  };
}

export function importLegacyBackup(
  inc: LegacyBackup,
  existingItems: ItemsMap,
  stamp: number,
  device: string
): ItemsMap {
  const out: ItemsMap = {};
  inc.habits.forEach((h, i) => {
    if (!h || typeof h.id !== 'string' || /[:]/.test(h.id)) return;
    out[`h:${h.id}`] = {
      v: {
        e: String(h.emoji || '•').slice(0, 8),
        n: String(h.name || '').slice(0, 80),
        o: i,
        g: inferGroup(String(h.name || ''), h.group),
      },
      t: stamp,
      d: device,
    };
  });

  for (const ym of Object.keys(inc.data || {})) {
    if (!/^\d{4}-\d{2}$/.test(ym)) continue;
    const md = inc.data[ym] || { checks: {}, mood: {}, sleep: {} };
    for (const k of Object.keys(md.checks || {})) {
      const val = md.checks[k];
      if (val && /^[^:]+:\d+$/.test(k)) {
        out[`c:${ym}:${k}`] = { v: val === 0.5 ? 0.5 : 1, t: stamp, d: device };
      }
    }
    for (const d of Object.keys(md.mood || {})) {
      const v = Number(md.mood[d]);
      if (v >= 1 && v <= 5) out[`m:${ym}:${d}`] = { v: Math.round(v), t: stamp, d: device };
    }
    for (const d of Object.keys(md.sleep || {})) {
      const v = Number(md.sleep[d]);
      if (Number.isFinite(v)) out[`s:${ym}:${d}`] = { v: clamp(v, 0, 24), t: stamp, d: device };
    }
  }

  for (const k of Object.keys(existingItems)) {
    if (!(k in out) && existingItems[k].v !== 0 && existingItems[k].v !== null) {
      out[k] = { v: tombValue(k), t: stamp, d: device };
    }
  }
  return out;
}

export function applyRecommendedPreset(
  existingItems: ItemsMap,
  stamp: number,
  device: string
): { nextItems: ItemsMap; keptChecks: number } {
  const currentHabits = extractHabits(existingItems);
  const next: ItemsMap = { ...existingItems };
  const usedHabitIds = new Set<string>();
  let keptChecks = 0;

  // Match each recommended habit to the best existing habit (keeping its ID + all checkmarks!)
  RECOMMENDED_STACK.forEach((rec, index) => {
    let matched = currentHabits.find(
      (h) =>
        !usedHabitIds.has(h.id) &&
        rec.matchTokens.some((tok) => h.name.toLowerCase().includes(tok))
    );

    if (matched) {
      usedHabitIds.add(matched.id);
      next[`h:${matched.id}`] = {
        v: { e: rec.emoji, n: rec.name, o: index, g: rec.group },
        t: stamp,
        d: device,
      };
      for (const k of Object.keys(existingItems)) {
        if (k.startsWith('c:') && k.split(':')[2] === matched.id && Number(existingItems[k].v) > 0) {
          keptChecks++;
        }
      }
    } else {
      const nid = `h_opt_${rec.key}`;
      usedHabitIds.add(nid);
      next[`h:${nid}`] = {
        v: { e: rec.emoji, n: rec.name, o: index, g: rec.group },
        t: stamp,
        d: device,
      };
    }
  });

  // Archive unmatched habits without deleting checkmarks of matched ones
  for (const h of currentHabits) {
    if (!usedHabitIds.has(h.id)) {
      next[`h:${h.id}`] = { v: null, t: stamp, d: device };
    }
  }

  return { nextItems: next, keptChecks };
}
