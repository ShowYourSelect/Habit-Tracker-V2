import React from 'react';
import { ChevronLeft, ChevronRight, Download as InstallIcon } from 'lucide-react';
import {
  APP_VERSION,
  MONTHS,
  MOOD_NAMES,
  getMood,
  getSleep,
  getToday,
} from '../lib/habitStore';
import type {
  CheckValue,
  ItemsMap,
  LayoutPref,
  MonthStats,
  SyncStatus,
  ThemeMode,
} from '../types/habit';
import { AnalyticsBar } from './AnalyticsBar';
import { HabitGridDesktop } from './HabitGridDesktop';

interface DesktopViewProps {
  items: ItemsMap;
  stats: MonthStats;
  year: number;
  month: number;
  selectedHabitId: string | null;
  groupByTime: boolean;
  layoutPref: LayoutPref;
  theme: ThemeMode;
  syncStatus: SyncStatus;
  syncText: string;
  canInstallPWA: boolean;
  onInstallPWA: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeMonth: (year: number, month: number) => void;
  onSelectHabit: (id: string) => void;
  onToggleGroupByTime: () => void;
  onSetCheck: (hid: string, day: number, val: CheckValue) => void;
  onCycleMood: (day: number) => void;
  onSaveSleep: (day: number, hours: number | null) => void;
  onEditHabit: (id: string) => void;
  onAddHabit: () => void;
  onOpenOptimize: () => void;
  onOpenSnapshot: () => void;
  onExport: () => void;
  onImport: () => void;
  onResetMonth: () => void;
  onOpenSync: () => void;
  onMoveHabit: (id: string, dir: -1 | 1) => void;
  onDeleteHabit: (id: string) => void;
  onCycleLayout: () => void;
  onCheckUpdates: () => void;
}

const MOOD_COLORS: Record<number, string> = {
  0: 'border-slate-500/60',
  1: 'bg-[#e75d43] border-[#f28b74]',
  2: 'bg-[#f4a340] border-[#ffcc79]',
  3: 'bg-[#f2d55e] border-[#ffe98c]',
  4: 'bg-[#5fc982] border-[#94e5a9]',
  5: 'bg-[#48b5ff] border-[#a1dcff]',
};

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string; swatch: string }> = [
  { id: 'blue', label: 'Blue', swatch: 'bg-[#2498ff]' },
  { id: 'black', label: 'Black', swatch: 'bg-zinc-900 border border-white/50' },
  { id: 'white', label: 'White', swatch: 'bg-white border border-slate-400' },
];

export const DesktopView: React.FC<DesktopViewProps> = ({
  items,
  stats,
  year,
  month,
  selectedHabitId,
  groupByTime,
  layoutPref,
  theme,
  syncStatus,
  syncText,
  canInstallPWA,
  onInstallPWA,
  onChangeTheme,
  onChangeMonth,
  onSelectHabit,
  onToggleGroupByTime,
  onSetCheck,
  onCycleMood,
  onSaveSleep,
  onEditHabit,
  onAddHabit,
  onOpenOptimize,
  onOpenSnapshot,
  onExport,
  onImport,
  onResetMonth,
  onOpenSync,
  onMoveHabit,
  onDeleteHabit,
  onCycleLayout,
  onCheckUpdates,
}) => {
  const now = getToday();
  const isNowMonth = now.y === year && now.m === month;
  const years: number[] = [];
  for (let y = Math.min(now.y - 5, year - 1); y <= Math.max(now.y + 5, year + 1); y++) {
    years.push(y);
  }

  return (
    <div className="max-w-[1840px] mx-auto pt-[calc(10px+env(safe-area-inset-top,0px))] pr-[calc(14px+env(safe-area-inset-right,0px))] pb-[calc(12px+env(safe-area-inset-bottom,0px))] pl-[calc(14px+env(safe-area-inset-left,0px))] flex flex-col gap-2.5">
      {/* Compact top header */}
      <header className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-[minmax(250px,1.2fr)_minmax(180px,0.85fr)_minmax(230px,0.95fr)_repeat(3,minmax(125px,0.58fr))] gap-2.5">
        <section
          className="col-span-2 md:col-span-1 rounded-lg border px-4 py-2.5 flex items-center gap-3"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <img
            src="./icon-192.png"
            alt="Habit Tracker"
            className="w-9 h-9 rounded-lg border shrink-0"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          <div className="min-w-0">
            <div
              className="text-[10px] tracking-[0.16em] uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              Personal Productivity / {year}
            </div>
            <h1
              className="text-lg font-bold tracking-tight leading-tight truncate"
              style={{ color: 'var(--text-main)' }}
            >
              HABIT TRACKER
            </h1>
            <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
              Discipline · Better You · {year}
            </p>
          </div>
        </section>

        <section
          className="rounded-lg border px-3 py-2 flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => onChangeMonth(year, month - 1)}
            aria-label="Previous month"
            className="p-1.5 rounded-md transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <div
              className="text-lg font-semibold leading-tight"
              style={{ color: 'var(--text-main)' }}
            >
              {MONTHS[month]}
            </div>
            {!isNowMonth && (
              <button
                type="button"
                onClick={() => onChangeMonth(now.y, now.m)}
                className="text-[11px] hover:underline mt-0.5"
                style={{ color: 'var(--accent-text)' }}
              >
                Jump to today
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => onChangeMonth(year, month + 1)}
            aria-label="Next month"
            className="p-1.5 rounded-md transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </section>

        {/* Calendar Settings + Theme Switcher */}
        <section
          className="rounded-lg border px-3.5 py-2 flex flex-col justify-between gap-1.5"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[10px] font-semibold tracking-wider uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              Settings
            </span>
            <div
              className="inline-flex items-center gap-0.5 rounded-md border p-0.5"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
              }}
              role="group"
              aria-label="Theme selector"
            >
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeTheme(opt.id)}
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-medium transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-on-fill)',
                          }
                        : {
                            color: 'var(--text-muted)',
                          }
                    }
                  >
                    <span className={`w-2 h-2 rounded-full ${opt.swatch}`} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              <span className="sr-only">Year</span>
              <select
                value={year}
                onChange={(e) => onChangeMonth(Number(e.target.value), month)}
                className="w-full rounded border px-2 py-1 text-xs focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-input)',
                  color: 'var(--text-main)',
                }}
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              <span className="sr-only">Month</span>
              <select
                value={month}
                onChange={(e) => onChangeMonth(year, Number(e.target.value))}
                className="w-full rounded border px-2 py-1 text-xs focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-input)',
                  color: 'var(--text-main)',
                }}
              >
                {MONTHS.map((mName, idx) => (
                  <option key={mName} value={idx}>
                    {mName}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {/* KPI 1 */}
        <section
          className="rounded-lg border px-3.5 py-2.5 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className="text-[10px] font-semibold tracking-wider uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              Completion
            </span>
            <span className="text-[10px]" style={{ color: 'var(--text-faint)' }}>
              {isNowMonth ? 'To date' : 'Month'}
            </span>
          </div>
          <div
            className="text-2xl font-bold font-mono-num mt-0.5"
            style={{ color: 'var(--text-main)' }}
          >
            {stats.pct}%
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden mt-1.5"
            style={{ backgroundColor: 'var(--bar-track)' }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-200"
              style={{ width: `${stats.pct}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>
        </section>

        {/* KPI 2 */}
        <section
          className="rounded-lg border px-3.5 py-2.5 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className="text-[10px] font-semibold tracking-wider uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              Completed
            </span>
            <span
              className="text-[10px] font-mono-num"
              style={{ color: 'var(--text-faint)' }}
            >
              {stats.fullMonthTotal} mo
            </span>
          </div>
          <div
            className="text-2xl font-bold font-mono-num mt-0.5 whitespace-nowrap"
            style={{ color: 'var(--text-main)' }}
          >
            {stats.done}{' '}
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              / {stats.elapsedTotal}
            </span>
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden mt-1.5"
            style={{ backgroundColor: 'var(--bar-track)' }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-200"
              style={{
                width: `${stats.elapsedTotal > 0 ? Math.min(100, (stats.done / stats.elapsedTotal) * 100) : 0}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </section>

        {/* KPI 3 */}
        <section
          className="rounded-lg border px-3.5 py-2.5 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className="text-[10px] font-semibold tracking-wider uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              Active Habits
            </span>
            <span className="text-[10px]" style={{ color: 'var(--text-faint)' }}>
              {stats.habits.length <= 7 ? 'Optimal' : 'Heavy'}
            </span>
          </div>
          <div
            className="text-2xl font-bold font-mono-num mt-0.5"
            style={{ color: 'var(--text-main)' }}
          >
            {stats.habits.length}
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden mt-1.5"
            style={{ backgroundColor: 'var(--bar-track)' }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-200"
              style={{
                width: `${Math.min(100, (stats.habits.length / 10) * 100)}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </section>
      </header>

      <AnalyticsBar stats={stats} year={year} month={month} />

      <HabitGridDesktop
        items={items}
        stats={stats}
        year={year}
        month={month}
        selectedHabitId={selectedHabitId}
        groupByTime={groupByTime}
        syncStatus={syncStatus}
        syncText={syncText}
        onSelectHabit={onSelectHabit}
        onToggleGroupByTime={onToggleGroupByTime}
        onSetCheck={onSetCheck}
        onEditHabit={onEditHabit}
        onAddHabit={onAddHabit}
        onOpenOptimize={onOpenOptimize}
        onOpenSnapshot={onOpenSnapshot}
        onExport={onExport}
        onImport={onImport}
        onResetMonth={onResetMonth}
        onOpenSync={onOpenSync}
        onMoveHabit={onMoveHabit}
        onDeleteHabit={onDeleteHabit}
      />

      {/* Overall Wellness */}
      <section
        className="rounded-lg border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="px-4 py-2 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-main)' }}>
            Overall Wellness
          </h2>
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Mood (click to cycle) · Sleep (hours)
          </span>
        </div>

        <div className="overflow-x-auto tracker-scroll">
          <div className="min-w-max">
            <div
              className="flex items-center border-b"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div
                className="sticky left-0 z-10 w-[268px] min-w-[268px] border-r px-3.5 py-2 text-xs flex items-center gap-2"
                style={{
                  backgroundColor: 'var(--bg-sticky)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
              >
                <span>☻</span>
                <span>Mood</span>
              </div>
              <div
                className="flex-1 grid"
                style={{ gridTemplateColumns: `repeat(${stats.days}, minmax(28px, 1fr))` }}
              >
                {Array.from({ length: stats.days }, (_, i) => {
                  const d = i + 1;
                  const mood = getMood(items, stats.ym, d);
                  const isToday = isNowMonth && d === now.d;
                  return (
                    <div
                      key={d}
                      className="h-8 flex items-center justify-center border-r last:border-r-0"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: isToday ? 'var(--bg-today)' : undefined,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onCycleMood(d)}
                        title={`Day ${d}: ${mood ? MOOD_NAMES[mood] : 'Set mood'}`}
                        aria-label={`Mood day ${d}, ${mood ? MOOD_NAMES[mood] : 'not set'}`}
                        className={`w-3.5 h-3.5 rounded-full border-2 transition-transform hover:scale-125 ${MOOD_COLORS[mood]}`}
                        style={
                          mood === 0
                            ? { backgroundColor: 'var(--check-empty-bg)' }
                            : undefined
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center">
              <div
                className="sticky left-0 z-10 w-[268px] min-w-[268px] border-r px-3.5 py-2 text-xs flex items-center gap-2"
                style={{
                  backgroundColor: 'var(--bg-sticky)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-main)',
                }}
              >
                <span>▱</span>
                <span>Hours of Sleep</span>
              </div>
              <div
                className="flex-1 grid"
                style={{ gridTemplateColumns: `repeat(${stats.days}, minmax(28px, 1fr))` }}
              >
                {Array.from({ length: stats.days }, (_, i) => {
                  const d = i + 1;
                  const sleep = getSleep(items, stats.ym, d);
                  const isToday = isNowMonth && d === now.d;
                  return (
                    <div
                      key={d}
                      className="h-8 flex items-center justify-center border-r last:border-r-0"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: isToday ? 'var(--bg-today)' : undefined,
                      }}
                    >
                      <input
                        key={`${stats.ym}-${d}-${sleep ?? 'empty'}`}
                        type="number"
                        min={0}
                        max={24}
                        step={0.1}
                        defaultValue={sleep === null ? '' : sleep}
                        placeholder="—"
                        aria-label={`Hours of sleep, day ${d}`}
                        onBlur={(e) => {
                          const raw = e.target.value.trim();
                          if (raw === '') {
                            if (sleep !== null) onSaveSleep(d, null);
                            return;
                          }
                          const num = Number(raw);
                          if (Number.isFinite(num)) {
                            const clamped = Math.max(0, Math.min(24, num));
                            if (clamped !== sleep) onSaveSleep(d, clamped);
                          }
                        }}
                        className="no-spin w-full h-full bg-transparent text-center text-[11px] font-mono-num focus:outline-none"
                        style={{ color: 'var(--text-main)' }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Month Strip */}
      <nav aria-label="Months" className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
        <button
          type="button"
          onClick={() => onChangeMonth(year - 1, month)}
          aria-label="Previous year"
          className="p-1.5 transition-colors shrink-0"
          style={{ color: 'var(--text-muted)' }}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {MONTHS.map((name, idx) => (
          <button
            key={name}
            type="button"
            onClick={() => onChangeMonth(year, idx)}
            className="flex-1 min-w-[74px] py-1.5 px-2 rounded-md border text-xs transition-colors"
            style={
              idx === month
                ? {
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent)',
                    color: 'var(--text-main)',
                    fontWeight: 600,
                  }
                : {
                    backgroundColor: 'var(--bg-panel)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }
            }
          >
            {name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChangeMonth(year + 1, month)}
          aria-label="Next year"
          className="p-1.5 transition-colors shrink-0"
          style={{ color: 'var(--text-muted)' }}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </nav>

      {/* Footer */}
      <footer
        className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 px-1"
        style={{ color: 'var(--text-faint)' }}
      >
        <span>Small steps. Big changes.</span>
        <div className="flex items-center gap-3">
          {canInstallPWA && (
            <button
              type="button"
              onClick={onInstallPWA}
              className="inline-flex items-center gap-1 underline"
              style={{ color: 'var(--accent-text)' }}
            >
              <InstallIcon className="w-3 h-3" />
              Install app
            </button>
          )}
          <button type="button" onClick={onCycleLayout} className="underline">
            Layout: {layoutPref}
          </button>
          <button type="button" onClick={onCheckUpdates} className="underline">
            Check for updates
          </button>
          <span>Habit Tracker · v{APP_VERSION} · {year}</span>
        </div>
      </footer>
    </div>
  );
};
