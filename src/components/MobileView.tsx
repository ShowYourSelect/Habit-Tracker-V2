import React, { useEffect, useRef } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  MoreHorizontal,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  APP_VERSION,
  DOW_FULL,
  DOW_SHORT,
  GROUP_META,
  MONTHS,
  MOOD_NAMES,
  clamp,
  dowOf,
  getCheck,
  getMood,
  getSleep,
  getToday,
} from '../lib/habitStore';
import type {
  CheckValue,
  ItemsMap,
  MobileTab,
  MonthStats,
  SyncStatus,
  ThemeMode,
} from '../types/habit';
import { AnalyticsBar } from './AnalyticsBar';

interface MobileViewProps {
  items: ItemsMap;
  stats: MonthStats;
  year: number;
  month: number;
  selectedDay: number;
  activeTab: MobileTab;
  theme: ThemeMode;
  syncStatus: SyncStatus;
  syncShortText: string;
  onChangeTheme: (theme: ThemeMode) => void;
  onSelectDay: (day: number) => void;
  onChangeTab: (tab: MobileTab) => void;
  onChangeMonth: (year: number, month: number) => void;
  onOpenMonthSheet: () => void;
  onOpenMoreSheet: () => void;
  onOpenSync: () => void;
  onOpenSnapshot: () => void;
  onSetCheck: (hid: string, day: number, val: CheckValue) => void;
  onEditHabit: (id: string) => void;
  onAddHabit: () => void;
  onSetMood: (day: number, mood: number) => void;
  onCycleMood: (day: number) => void;
  onSaveSleep: (day: number, hours: number | null) => void;
}

const MOOD_DOT_CLASSES: Record<number, string> = {
  1: 'bg-[#e75d43] border-[#f28b74]',
  2: 'bg-[#f4a340] border-[#ffcc79]',
  3: 'bg-[#f2d55e] border-[#ffe98c]',
  4: 'bg-[#5fc982] border-[#94e5a9]',
  5: 'bg-[#48b5ff] border-[#a1dcff]',
};

const THEME_CYCLE: ThemeMode[] = ['blue', 'black', 'white'];
const THEME_SWATCH: Record<ThemeMode, string> = {
  blue: 'bg-[#2498ff]',
  black: 'bg-zinc-900 border border-white/60',
  white: 'bg-white border border-slate-400',
};

export const MobileView: React.FC<MobileViewProps> = ({
  items,
  stats,
  year,
  month,
  selectedDay,
  activeTab,
  theme,
  syncStatus,
  syncShortText,
  onChangeTheme,
  onSelectDay,
  onChangeTab,
  onChangeMonth,
  onOpenMonthSheet,
  onOpenMoreSheet,
  onOpenSync,
  onOpenSnapshot,
  onSetCheck,
  onEditHabit,
  onAddHabit,
  onSetMood,
  onCycleMood,
  onSaveSleep,
}) => {
  const stripRef = useRef<HTMLDivElement>(null);
  const now = getToday();
  const isNowMonth = now.y === year && now.m === month;
  const day = clamp(selectedDay, 1, stats.days);

  useEffect(() => {
    if (activeTab !== 'day' || !stripRef.current) return;
    const chip = stripRef.current.querySelector(`[data-day-chip="${day}"]`) as HTMLElement | null;
    if (chip) {
      stripRef.current.scrollTo({
        left: chip.offsetLeft - stripRef.current.clientWidth / 2 + chip.clientWidth / 2,
        behavior: 'smooth',
      });
    }
  }, [day, activeTab, month, year]);

  const dayDone = stats.habits.reduce(
    (sum, h) => sum + getCheck(items, stats.ym, h.id, day),
    0
  );
  const dayScoreDisplay = Number.isInteger(dayDone) ? dayDone : dayDone.toFixed(1);
  const dayPct = stats.habits.length ? Math.round((dayDone / stats.habits.length) * 100) : 0;
  const mood = getMood(items, stats.ym, day);
  const sleep = getSleep(items, stats.ym, day);

  const dotColor =
    syncStatus.state === 'ok'
      ? 'bg-emerald-400'
      : syncStatus.state === 'syncing' || syncStatus.state === 'pending'
        ? 'bg-sky-400 animate-pulse'
        : syncStatus.state === 'offline'
          ? 'bg-amber-400'
          : syncStatus.state === 'error'
            ? 'bg-rose-400'
            : 'bg-slate-500';

  const cycleTheme = () => {
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(theme) + 1) % THEME_CYCLE.length];
    onChangeTheme(next);
  };

  return (
    <div className="max-w-2xl mx-auto pt-[calc(10px+env(safe-area-inset-top,0px))] pr-[calc(10px+env(safe-area-inset-right,0px))] pb-[calc(24px+env(safe-area-inset-bottom,0px))] pl-[calc(10px+env(safe-area-inset-left,0px))] flex flex-col gap-2">
      {/* Header */}
      <header
        className="rounded-xl border px-3 py-2 flex items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="./icon-192.png"
            alt="Habit Tracker"
            className="w-8 h-8 rounded-lg border shrink-0"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          <div className="min-w-0">
            <div
              className="text-[9px] tracking-[0.14em] uppercase truncate"
              style={{ color: 'var(--text-muted)' }}
            >
              Personal Productivity
            </div>
            <h1
              className="text-sm font-bold leading-tight truncate"
              style={{ color: 'var(--text-main)' }}
            >
              HABIT TRACKER
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Switch theme (current: ${theme})`}
            title={`Theme: ${theme}`}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border"
            style={{
              backgroundColor: 'var(--bg-button)',
              borderColor: 'var(--border-input)',
            }}
          >
            <span className={`w-3.5 h-3.5 rounded-full ${THEME_SWATCH[theme]}`} />
          </button>
          <button
            type="button"
            onClick={onOpenSync}
            aria-label="Sync settings"
            className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs min-h-[38px]"
            style={{
              backgroundColor: 'var(--bg-button)',
              borderColor: 'var(--border-input)',
              color: 'var(--text-main)',
            }}
          >
            <span className={`w-2 h-2 rounded-full ${dotColor}`} />
            <span className="max-w-[78px] truncate">{syncShortText}</span>
          </button>
          <button
            type="button"
            onClick={onOpenMoreSheet}
            aria-label="Menu"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border"
            style={{
              backgroundColor: 'var(--bg-button)',
              borderColor: 'var(--border-input)',
              color: 'var(--text-main)',
            }}
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Month bar */}
      <section
        className="rounded-xl border px-1.5 py-1 flex items-center justify-between"
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <button
          type="button"
          onClick={() => onChangeMonth(year, month - 1)}
          aria-label="Previous month"
          className="w-11 h-11 flex items-center justify-center rounded-lg"
          style={{ color: 'var(--text-main)' }}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onOpenMonthSheet}
          className="flex-1 h-11 text-base font-semibold"
          style={{ color: 'var(--text-main)' }}
        >
          {MONTHS[month]}{' '}
          <span className="font-normal text-sm" style={{ color: 'var(--text-muted)' }}>
            {year} ▾
          </span>
        </button>
        <button
          type="button"
          onClick={() => onChangeMonth(year, month + 1)}
          aria-label="Next month"
          className="w-11 h-11 flex items-center justify-center rounded-lg"
          style={{ color: 'var(--text-main)' }}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </section>

      {/* 3 compact KPIs */}
      <div className="grid grid-cols-3 gap-2">
        <section
          className="rounded-xl border p-2.5"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="text-[10px] font-semibold tracking-wider uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            To Date
          </div>
          <div
            className="text-xl font-bold font-mono-num mt-0.5"
            style={{ color: 'var(--text-main)' }}
          >
            {stats.pct}%
          </div>
          <div
            className="h-1 rounded-full overflow-hidden mt-1.5"
            style={{ backgroundColor: 'var(--bar-track)' }}
          >
            <div
              className="h-full rounded-full"
              style={{ width: `${stats.pct}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>
        </section>

        <section
          className="rounded-xl border p-2.5"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="text-[10px] font-semibold tracking-wider uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            Completed
          </div>
          <div
            className="text-xl font-bold font-mono-num mt-0.5 truncate"
            style={{ color: 'var(--text-main)' }}
          >
            {stats.done}
            <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
              /{stats.elapsedTotal}
            </span>
          </div>
          <div
            className="h-1 rounded-full overflow-hidden mt-1.5"
            style={{ backgroundColor: 'var(--bar-track)' }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${stats.elapsedTotal ? Math.min(100, (stats.done / stats.elapsedTotal) * 100) : 0}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </section>

        <section
          className="rounded-xl border p-2.5"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="text-[10px] font-semibold tracking-wider uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            Habits
          </div>
          <div
            className="text-xl font-bold font-mono-num mt-0.5"
            style={{ color: 'var(--text-main)' }}
          >
            {stats.habits.length}
          </div>
          <div
            className="h-1 rounded-full overflow-hidden mt-1.5"
            style={{ backgroundColor: 'var(--bar-track)' }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.min(100, (stats.habits.length / 10) * 100)}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </section>
      </div>

      {/* Segmented View Switcher + Snap Result button */}
      <div className="flex items-center gap-2">
        <nav
          aria-label="Views"
          className="flex-1 grid grid-cols-3 gap-1 rounded-xl border p-1"
          style={{
            backgroundColor: 'var(--bg-panel-alt)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {(['day', 'month', 'stats'] as MobileTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onChangeTab(tab)}
              className="min-h-[38px] rounded-lg text-sm font-medium capitalize transition-colors border"
              style={
                activeTab === tab
                  ? {
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--text-main)',
                    }
                  : {
                      borderColor: 'transparent',
                      color: 'var(--text-muted)',
                    }
              }
            >
              {tab}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={onOpenSnapshot}
          className="inline-flex items-center gap-1.5 min-h-[46px] px-3 rounded-xl border text-xs font-semibold shrink-0"
          style={{
            backgroundColor: 'var(--accent)',
            borderColor: 'var(--accent)',
            color: 'var(--accent-on-fill)',
          }}
        >
          <Camera className="w-4 h-4" />
          <span>Snap</span>
        </button>
      </div>

      {/* DAY TAB */}
      {activeTab === 'day' && (
        <>
          <div ref={stripRef} className="flex gap-1.5 overflow-x-auto no-scrollbar py-1">
            {Array.from({ length: stats.days }, (_, i) => {
              const dd = i + 1;
              const sum = stats.habits.reduce(
                (acc, h) => acc + getCheck(items, stats.ym, h.id, dd),
                0
              );
              const pct = stats.habits.length ? (sum / stats.habits.length) * 100 : 0;
              const isSel = dd === day;
              const isTod = isNowMonth && dd === now.d;
              return (
                <button
                  key={dd}
                  data-day-chip={dd}
                  type="button"
                  onClick={() => onSelectDay(dd)}
                  className="flex-none w-12 py-1.5 rounded-xl border flex flex-col items-center gap-0.5 transition-colors"
                  style={
                    isSel
                      ? {
                          backgroundColor: 'var(--accent-soft)',
                          borderColor: 'var(--accent)',
                          color: 'var(--text-main)',
                        }
                      : {
                          backgroundColor: 'var(--bg-panel)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    {DOW_SHORT[dowOf(year, month, dd)]}
                  </span>
                  <span
                    className="text-base font-semibold font-mono-num"
                    style={isTod ? { color: 'var(--accent-text)' } : undefined}
                  >
                    {dd}
                  </span>
                  <span
                    className="w-7 h-[3px] rounded-full overflow-hidden mt-0.5"
                    style={{ backgroundColor: 'var(--bar-track)' }}
                  >
                    <span
                      className="block h-full"
                      style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <section
            className="rounded-xl border p-3"
            style={{
              backgroundColor: 'var(--bg-panel)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-baseline justify-between mb-2">
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-main)' }}>
                {DOW_FULL[dowOf(year, month, day)]}, {MONTHS[month]} {day}
              </h2>
              <span
                className="text-sm font-semibold font-mono-num"
                style={{ color: 'var(--accent-text)' }}
              >
                {dayScoreDisplay}/{stats.habits.length}
              </span>
            </div>

            <div
              className="h-1.5 rounded-full overflow-hidden mb-3"
              style={{ backgroundColor: 'var(--bar-track)' }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-200"
                style={{ width: `${dayPct}%`, backgroundColor: 'var(--accent)' }}
              />
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {stats.habits.map((h) => {
                const val = getCheck(items, stats.ym, h.id, day);
                const hs = stats.habitStats[h.id] || { monthScore: 0, streak: 0 };
                const meta = GROUP_META[h.group];
                return (
                  <div
                    key={h.id}
                    className="flex items-center gap-2 py-2.5 min-h-[54px]"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <button
                      type="button"
                      onClick={() => onSetCheck(h.id, day, val === 1 ? 0 : 1)}
                      className="flex-1 flex items-center gap-3 min-w-0 text-left py-1"
                    >
                      <span
                        className="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors"
                        style={
                          val === 1
                            ? {
                                backgroundColor: 'var(--accent)',
                                borderColor: 'var(--accent-bright)',
                                color: 'var(--accent-on-fill)',
                              }
                            : val === 0.5
                              ? {
                                  backgroundColor: 'rgba(245, 158, 11, 0.2)',
                                  borderColor: 'rgba(245, 158, 11, 0.85)',
                                  color: '#f59e0b',
                                }
                              : {
                                  backgroundColor: 'var(--check-empty-bg)',
                                  borderColor: 'var(--check-empty-border)',
                                }
                        }
                      >
                        {val === 1 && <Check className="w-4 h-4 stroke-[3]" />}
                        {val === 0.5 && (
                          <span className="text-xs font-bold font-mono-num">½</span>
                        )}
                      </span>
                      <span className="text-xl leading-none shrink-0">{h.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <div
                          className="text-sm font-medium truncate"
                          style={{
                            color: val === 1 ? 'var(--text-muted)' : 'var(--text-main)',
                          }}
                        >
                          {h.name}
                        </div>
                        <div
                          className="flex items-center gap-2 text-[11px] font-mono-num"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <span className={meta.textClass}>{meta.label}</span>
                          <span>·</span>
                          <span>
                            {Number.isInteger(hs.monthScore)
                              ? hs.monthScore
                              : hs.monthScore.toFixed(1)}
                            /{stats.days}
                          </span>
                          {hs.streak >= 2 && (
                            <>
                              <span>·</span>
                              <span className="inline-flex items-center gap-0.5 text-amber-500">
                                <Flame className="w-3 h-3" />
                                {hs.streak}d
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSetCheck(h.id, day, val === 0.5 ? 0 : 0.5)}
                      title="Toggle 50% partial"
                      className="w-10 h-10 rounded-lg border text-xs font-bold font-mono-num shrink-0 transition-colors"
                      style={
                        val === 0.5
                          ? {
                              borderColor: 'rgba(245, 158, 11, 0.85)',
                              backgroundColor: 'rgba(245, 158, 11, 0.2)',
                              color: '#f59e0b',
                            }
                          : {
                              borderColor: 'var(--border-input)',
                              backgroundColor: 'var(--bg-button)',
                              color: 'var(--text-muted)',
                            }
                      }
                    >
                      ½
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditHabit(h.id)}
                      aria-label={`Edit ${h.name}`}
                      className="w-10 h-10 flex items-center justify-center rounded-lg shrink-0"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}

              {!stats.habits.length && (
                <div className="py-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                  No habits yet.
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onAddHabit}
              className="mt-2 w-full min-h-[44px] rounded-xl border text-sm font-medium flex items-center justify-center gap-2"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-text)',
              }}
            >
              <Plus className="w-4 h-4" />
              Add habit
            </button>
          </section>

          <section
            className="rounded-xl border p-3"
            style={{
              backgroundColor: 'var(--bg-panel)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2 className="text-base font-semibold mb-3" style={{ color: 'var(--text-main)' }}>
              Overall Wellness
            </h2>
            <div className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
              Mood
            </div>
            <div className="grid grid-cols-5 gap-1.5 mb-4">
              {[1, 2, 3, 4, 5].map((v) => {
                const isSel = mood === v;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => onSetMood(day, isSel ? 0 : v)}
                    className="min-h-[56px] rounded-xl flex flex-col items-center justify-center gap-1.5 text-[10px] border transition-colors"
                    style={
                      isSel
                        ? {
                            borderColor: 'var(--accent)',
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--text-main)',
                          }
                        : {
                            borderColor: 'transparent',
                            color: 'var(--text-muted)',
                          }
                    }
                  >
                    <span
                      className={`w-7 h-7 rounded-full border-2 ${MOOD_DOT_CLASSES[v]} ${
                        isSel ? 'opacity-100' : 'opacity-65'
                      }`}
                    />
                    <span>{MOOD_NAMES[v]}</span>
                  </button>
                );
              })}
            </div>

            <div className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Hours of sleep
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = clamp(
                    Math.round(((sleep === null ? 7 : sleep) - 0.5) * 2) / 2,
                    0,
                    24
                  );
                  onSaveSleep(day, next);
                }}
                aria-label="Less sleep"
                className="w-12 h-12 rounded-xl border text-xl"
                style={{
                  backgroundColor: 'var(--bg-button)',
                  borderColor: 'var(--border-input)',
                  color: 'var(--text-main)',
                }}
              >
                −
              </button>
              <input
                key={`${stats.ym}-${day}-${sleep ?? 'empty'}`}
                type="number"
                inputMode="decimal"
                min={0}
                max={24}
                step={0.1}
                defaultValue={sleep === null ? '' : sleep}
                placeholder="—"
                aria-label="Hours of sleep"
                onBlur={(e) => {
                  const raw = e.target.value.trim();
                  if (raw === '') {
                    if (sleep !== null) onSaveSleep(day, null);
                    return;
                  }
                  const num = Number(raw);
                  if (Number.isFinite(num)) onSaveSleep(day, clamp(num, 0, 24));
                }}
                className="no-spin flex-1 h-12 rounded-xl border text-center text-lg font-mono-num focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-input)',
                  color: 'var(--text-main)',
                }}
              />
              <button
                type="button"
                onClick={() => {
                  const next = clamp(
                    Math.round(((sleep === null ? 7 : sleep) + 0.5) * 2) / 2,
                    0,
                    24
                  );
                  onSaveSleep(day, next);
                }}
                aria-label="More sleep"
                className="w-12 h-12 rounded-xl border text-xl"
                style={{
                  backgroundColor: 'var(--bg-button)',
                  borderColor: 'var(--border-input)',
                  color: 'var(--text-main)',
                }}
              >
                +
              </button>
            </div>
          </section>
        </>
      )}

      {/* MONTH TAB */}
      {activeTab === 'month' && (
        <>
          <section
            className="rounded-xl border overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-panel)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="overflow-x-auto tracker-scroll">
              <table className="w-max min-w-full border-collapse table-fixed text-xs">
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-panel-alt)' }}>
                    <th
                      className="sticky left-0 z-10 w-[138px] min-w-[138px] max-w-[138px] border-b border-r px-2.5 py-2 text-left text-sm font-semibold"
                      style={{
                        backgroundColor: 'var(--bg-sticky)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-main)',
                      }}
                    >
                      Habits
                    </th>
                    {Array.from({ length: stats.days }, (_, i) => {
                      const d = i + 1;
                      const isTod = isNowMonth && d === now.d;
                      return (
                        <th
                          key={d}
                          className="w-[36px] min-w-[36px] border-b border-r py-1.5 text-center"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            backgroundColor: isTod ? 'var(--bg-today-head)' : undefined,
                            color: isTod ? 'var(--text-main)' : 'var(--text-secondary)',
                          }}
                        >
                          <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>
                            {DOW_SHORT[dowOf(year, month, d)]}
                          </div>
                          <div className="text-[11px] font-mono-num">{d}</div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {stats.habits.map((h) => (
                    <tr key={h.id}>
                      <td
                        className="sticky left-0 z-10 w-[138px] min-w-[138px] max-w-[138px] border-b border-r px-2 py-2"
                        style={{
                          backgroundColor: 'var(--bg-sticky)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onEditHabit(h.id)}
                          className="flex items-center gap-1.5 w-full text-left"
                        >
                          <span className="shrink-0">{h.emoji}</span>
                          <span
                            className="truncate text-xs"
                            style={{ color: 'var(--text-main)' }}
                          >
                            {h.name}
                          </span>
                        </button>
                      </td>
                      {Array.from({ length: stats.days }, (_, i) => {
                        const d = i + 1;
                        const val = getCheck(items, stats.ym, h.id, d);
                        return (
                          <td
                            key={d}
                            className="h-10 border-b border-r text-center"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <button
                              type="button"
                              onClick={() => onSetCheck(h.id, d, val === 1 ? 0 : 1)}
                              className="inline-flex items-center justify-center w-6 h-6 rounded border"
                              style={
                                val === 1
                                  ? {
                                      backgroundColor: 'var(--accent)',
                                      borderColor: 'var(--accent-bright)',
                                      color: 'var(--accent-on-fill)',
                                    }
                                  : val === 0.5
                                    ? {
                                        backgroundColor: 'rgba(245, 158, 11, 0.2)',
                                        borderColor: 'rgba(245, 158, 11, 0.85)',
                                        color: '#f59e0b',
                                      }
                                    : {
                                        backgroundColor: 'var(--check-empty-bg)',
                                        borderColor: 'var(--check-empty-border)',
                                      }
                              }
                            >
                              {val === 1 && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              {val === 0.5 && <span className="text-[10px] font-bold">½</span>}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr style={{ backgroundColor: 'var(--bg-panel-alt)' }}>
                    <td
                      className="sticky left-0 z-10 border-b border-r px-2 py-2 text-xs"
                      style={{
                        backgroundColor: 'var(--bg-panel-alt)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-main)',
                      }}
                    >
                      ☻ Mood
                    </td>
                    {Array.from({ length: stats.days }, (_, i) => {
                      const d = i + 1;
                      const m = getMood(items, stats.ym, d);
                      return (
                        <td
                          key={d}
                          className="h-10 border-b border-r text-center"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <button
                            type="button"
                            onClick={() => onCycleMood(d)}
                            aria-label={`Mood day ${d}`}
                            className={`w-5 h-5 rounded-full border-2 ${
                              m ? MOOD_DOT_CLASSES[m] : 'border-slate-500/60'
                            }`}
                            style={m ? undefined : { backgroundColor: 'var(--check-empty-bg)' }}
                          />
                        </td>
                      );
                    })}
                  </tr>
                  <tr style={{ backgroundColor: 'var(--bg-panel-alt)' }}>
                    <td
                      className="sticky left-0 z-10 border-r px-2 py-2 text-xs"
                      style={{
                        backgroundColor: 'var(--bg-panel-alt)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-main)',
                      }}
                    >
                      ▱ Sleep (h)
                    </td>
                    {Array.from({ length: stats.days }, (_, i) => {
                      const d = i + 1;
                      const sl = getSleep(items, stats.ym, d);
                      return (
                        <td
                          key={d}
                          className="h-10 border-r text-center"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <input
                            key={`${stats.ym}-m-${d}-${sl ?? 'empty'}`}
                            type="number"
                            inputMode="decimal"
                            min={0}
                            max={24}
                            step={0.1}
                            defaultValue={sl === null ? '' : sl}
                            placeholder="—"
                            onBlur={(e) => {
                              const raw = e.target.value.trim();
                              if (raw === '') {
                                if (sl !== null) onSaveSleep(d, null);
                                return;
                              }
                              const num = Number(raw);
                              if (Number.isFinite(num)) onSaveSleep(d, clamp(num, 0, 24));
                            }}
                            className="no-spin w-full h-full bg-transparent text-center text-xs font-mono-num"
                            style={{ color: 'var(--text-main)' }}
                          />
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <button
            type="button"
            onClick={onAddHabit}
            className="w-full min-h-[44px] rounded-xl border text-sm font-medium flex items-center justify-center gap-2"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-text)',
            }}
          >
            <Plus className="w-4 h-4" />
            Add habit
          </button>
        </>
      )}

      {/* STATS TAB */}
      {activeTab === 'stats' && <AnalyticsBar stats={stats} year={year} month={month} compact />}

      <footer
        className="flex items-center justify-between text-[11px] px-1 pt-1"
        style={{ color: 'var(--text-faint)' }}
      >
        <span>Small steps. Big changes.</span>
        <span className="inline-flex items-center gap-1">
          <RefreshCw className="w-3 h-3" />v{APP_VERSION}
        </span>
      </footer>
    </div>
  );
};
