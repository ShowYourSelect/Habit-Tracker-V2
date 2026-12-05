import React, { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  Download,
  Flame,
  Layers,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DOW_SHORT,
  GROUP_META,
  GROUP_ORDER,
  MONTHS,
  computeWeekBounds,
  dowOf,
  getCheck,
  getToday,
} from '../lib/habitStore';
import type {
  CheckValue,
  Habit,
  HabitGroup,
  ItemsMap,
  MonthStats,
  SyncStatus,
} from '../types/habit';

interface HabitGridDesktopProps {
  items: ItemsMap;
  stats: MonthStats;
  year: number;
  month: number;
  selectedHabitId: string | null;
  groupByTime: boolean;
  syncStatus: SyncStatus;
  syncText: string;
  onSelectHabit: (id: string) => void;
  onToggleGroupByTime: () => void;
  onSetCheck: (hid: string, day: number, val: CheckValue) => void;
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
}

interface CtxMenuState {
  id: string;
  x: number;
  y: number;
  day?: number;
}

export const HabitGridDesktop: React.FC<HabitGridDesktopProps> = ({
  items,
  stats,
  year,
  month,
  selectedHabitId,
  groupByTime,
  syncStatus,
  syncText,
  onSelectHabit,
  onToggleGroupByTime,
  onSetCheck,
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
}) => {
  const [ctx, setCtx] = useState<CtxMenuState | null>(null);
  const now = getToday();
  const isNowMonth = now.y === year && now.m === month;
  const weekBounds = useMemo(() => computeWeekBounds(year, month), [year, month]);

  const rows = useMemo(() => {
    if (!groupByTime) {
      return stats.habits.map((h) => ({ type: 'habit' as const, habit: h }));
    }
    const out: Array<
      | { type: 'group'; group: HabitGroup }
      | { type: 'habit'; habit: Habit }
    > = [];
    for (const grp of GROUP_ORDER) {
      const list = stats.habits.filter((h) => h.group === grp);
      if (!list.length) continue;
      out.push({ type: 'group', group: grp });
      for (const h of list) out.push({ type: 'habit', habit: h });
    }
    return out;
  }, [stats.habits, groupByTime]);

  const cycleCellClick = (e: React.MouseEvent, hid: string, day: number, cur: CheckValue) => {
    if (e.shiftKey || e.altKey) {
      onSetCheck(hid, day, cur === 0.5 ? 0 : 0.5);
      return;
    }
    if (cur === 0) onSetCheck(hid, day, 1);
    else if (cur === 0.5) onSetCheck(hid, day, 1);
    else onSetCheck(hid, day, 0);
  };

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

  return (
    <section
      className="rounded-lg border overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-subtle)',
      }}
      onClick={() => ctx && setCtx(null)}
    >
      <div className="overflow-x-auto tracker-scroll">
        <table className="w-full min-w-max border-collapse table-fixed text-xs">
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-panel-alt)' }}>
              <th
                rowSpan={3}
                className="sticky left-0 z-20 w-[268px] min-w-[268px] max-w-[268px] border-b border-r px-3.5 py-2.5 text-left align-bottom"
                style={{
                  backgroundColor: 'var(--bg-sticky)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-base font-semibold tracking-tight"
                    style={{ color: 'var(--text-main)' }}
                  >
                    My Habits
                  </span>
                  <span
                    className="text-[11px] font-normal"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Shift+click = ½
                  </span>
                </div>
              </th>
              {weekBounds.map(([start, end], idx) => (
                <th
                  key={idx}
                  colSpan={end - start + 1}
                  className="h-6 border-b border-r text-center text-[11px] font-semibold"
                  style={{
                    color: 'var(--text-secondary)',
                    borderColor: 'var(--border-subtle)',
                    borderLeftColor: idx > 0 ? 'var(--border-strong)' : undefined,
                    borderLeftWidth: idx > 0 ? '1px' : undefined,
                  }}
                >
                  Week {idx + 1}
                </th>
              ))}
            </tr>
            <tr style={{ backgroundColor: 'var(--bg-panel-alt)' }}>
              {Array.from({ length: stats.days }, (_, i) => {
                const d = i + 1;
                const isWeekStart = dowOf(year, month, d) === 0 && d !== 1;
                const isToday = isNowMonth && d === now.d;
                return (
                  <th
                    key={d}
                    className="w-[28px] min-w-[28px] h-5 border-b border-r text-center text-[10px] font-medium"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      borderLeftColor: isWeekStart ? 'var(--border-strong)' : undefined,
                      backgroundColor: isToday ? 'var(--bg-today-head)' : undefined,
                      color: isToday ? 'var(--accent-text)' : 'var(--text-muted)',
                    }}
                  >
                    {DOW_SHORT[dowOf(year, month, d)]}
                  </th>
                );
              })}
            </tr>
            <tr style={{ backgroundColor: 'var(--bg-panel-alt)' }}>
              {Array.from({ length: stats.days }, (_, i) => {
                const d = i + 1;
                const isWeekStart = dowOf(year, month, d) === 0 && d !== 1;
                const isToday = isNowMonth && d === now.d;
                return (
                  <th
                    key={d}
                    className={`w-[28px] min-w-[28px] h-5 border-b border-r text-center text-[11px] font-mono-num ${
                      isToday ? 'font-semibold' : 'font-normal'
                    }`}
                    style={{
                      borderColor: 'var(--border-subtle)',
                      borderLeftColor: isWeekStart ? 'var(--border-strong)' : undefined,
                      backgroundColor: isToday ? 'var(--bg-today-head)' : undefined,
                      color: isToday ? 'var(--text-main)' : 'var(--text-secondary)',
                    }}
                  >
                    {d}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => {
              if (row.type === 'group') {
                const meta = GROUP_META[row.group];
                return (
                  <tr key={`grp-${row.group}`} style={{ backgroundColor: 'var(--bg-panel-alt)' }}>
                    <td
                      className="sticky left-0 z-10 border-b border-r px-3.5 py-1"
                      style={{
                        backgroundColor: 'var(--bg-panel-alt)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div
                        className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                        <span>{meta.label}</span>
                      </div>
                    </td>
                    <td
                      colSpan={stats.days}
                      className="border-b h-5"
                      style={{
                        backgroundColor: 'var(--bg-panel-alt)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    />
                  </tr>
                );
              }

              const h = row.habit;
              const hs = stats.habitStats[h.id] || { monthScore: 0, streak: 0 };
              const isSelected = selectedHabitId === h.id;
              const meta = GROUP_META[h.group];

              return (
                <tr
                  key={h.id}
                  onClick={(e) => {
                    if (!(e.target as HTMLElement).closest('button')) {
                      onSelectHabit(h.id);
                    }
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setCtx({
                      id: h.id,
                      x: Math.min(e.clientX, window.innerWidth - 190),
                      y: Math.min(e.clientY, window.innerHeight - 170),
                    });
                  }}
                  className="group transition-colors"
                  style={{
                    backgroundColor: isSelected ? 'var(--bg-today)' : undefined,
                  }}
                >
                  <td
                    className="sticky left-0 z-10 border-b border-r px-3 py-1 transition-colors"
                    style={{
                      backgroundColor: isSelected ? 'var(--bg-sticky-selected)' : 'var(--bg-sticky)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onDoubleClick={() => onEditHabit(h.id)}
                        onClick={() => onSelectHabit(h.id)}
                        title="Double-click to edit, right-click for menu"
                        className="flex items-center gap-2 min-w-0 text-left transition-colors focus-visible:outline-none"
                      >
                        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
                        <span className="text-sm leading-none shrink-0">{h.emoji}</span>
                        <span
                          className="truncate text-[12.5px] font-medium"
                          style={{ color: 'var(--text-main)' }}
                        >
                          {h.name}
                        </span>
                      </button>

                      <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono-num">
                        {hs.streak >= 2 && (
                          <span
                            title={`${hs.streak}-day streak`}
                            className="inline-flex items-center gap-0.5 text-amber-500 font-medium"
                          >
                            <Flame className="w-3 h-3" />
                            {hs.streak}d
                          </span>
                        )}
                        <span style={{ color: 'var(--text-faint)' }}>
                          {Number.isInteger(hs.monthScore)
                            ? hs.monthScore
                            : hs.monthScore.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </td>

                  {Array.from({ length: stats.days }, (_, i) => {
                    const d = i + 1;
                    const val = getCheck(items, stats.ym, h.id, d);
                    const prevVal = d > 1 ? getCheck(items, stats.ym, h.id, d - 1) : 0;
                    const nextVal = d < stats.days ? getCheck(items, stats.ym, h.id, d + 1) : 0;
                    const isWeekStart = dowOf(year, month, d) === 0 && d !== 1;
                    const isToday = isNowMonth && d === now.d;
                    const linkLeft = val >= 0.5 && prevVal >= 0.5;
                    const linkRight = val >= 0.5 && nextVal >= 0.5;

                    return (
                      <td
                        key={d}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setCtx({
                            id: h.id,
                            day: d,
                            x: Math.min(e.clientX, window.innerWidth - 190),
                            y: Math.min(e.clientY, window.innerHeight - 190),
                          });
                        }}
                        className="relative h-[30px] border-b border-r text-center p-0"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          borderLeftColor: isWeekStart ? 'var(--border-strong)' : undefined,
                          backgroundColor: isToday ? 'var(--bg-today)' : undefined,
                        }}
                      >
                        {linkLeft && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 w-[5px] h-[2px]"
                            style={{ backgroundColor: 'var(--chain-color)' }}
                          />
                        )}
                        {linkRight && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[5px] h-[2px]"
                            style={{ backgroundColor: 'var(--chain-color)' }}
                          />
                        )}

                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={val === 1 ? 'true' : val === 0.5 ? 'mixed' : 'false'}
                          aria-label={`${h.name}, ${MONTHS[month]} ${d}${val === 0.5 ? ' (partial)' : ''}`}
                          onClick={(e) => cycleCellClick(e, h.id, d, val)}
                          className="relative z-10 inline-flex items-center justify-center w-[17px] h-[17px] rounded-[4px] border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1"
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
                                    borderColor: isToday
                                      ? 'var(--accent-border)'
                                      : 'var(--check-empty-border)',
                                  }
                          }
                        >
                          {val === 1 && <Check className="w-3 h-3 stroke-[3]" />}
                          {val === 0.5 && (
                            <span className="text-[9px] font-bold leading-none font-mono-num">
                              ½
                            </span>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}

            {!stats.habits.length && (
              <tr>
                <td
                  colSpan={stats.days + 1}
                  className="py-8 px-4 text-center text-sm"
                  style={{ color: 'var(--text-muted)' }}
                >
                  No habits yet. Click <strong style={{ color: 'var(--text-main)' }}>+ Add habit</strong> or{' '}
                  <strong style={{ color: 'var(--text-main)' }}>Optimize list</strong> to start.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Toolbar */}
      <div
        className="flex flex-wrap items-center gap-2 px-3 py-2 border-t"
        style={{
          backgroundColor: 'var(--bg-panel-alt)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <button
          type="button"
          onClick={onAddHabit}
          className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent-border)',
            color: 'var(--accent-text)',
          }}
        >
          <Plus className="w-3.5 h-3.5" />
          Add habit
        </button>

        <button
          type="button"
          onClick={onOpenSnapshot}
          className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
          style={{
            backgroundColor: 'var(--accent)',
            borderColor: 'var(--accent)',
            color: 'var(--accent-on-fill)',
          }}
        >
          <Camera className="w-3.5 h-3.5" />
          Snap Result
        </button>

        <button
          type="button"
          onClick={onOpenOptimize}
          className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-500 transition-colors whitespace-nowrap"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Optimize list
        </button>

        <button
          type="button"
          onClick={onToggleGroupByTime}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap"
          style={
            groupByTime
              ? {
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--accent-text)',
                }
              : {
                  backgroundColor: 'var(--bg-button)',
                  borderColor: 'var(--border-input)',
                  color: 'var(--text-secondary)',
                }
          }
        >
          <Layers className="w-3.5 h-3.5" />
          Group by time
        </button>

        <div
          className="h-4 w-px mx-0.5 hidden sm:block"
          style={{ backgroundColor: 'var(--border-subtle)' }}
        />

        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap"
          style={{
            backgroundColor: 'var(--bg-button)',
            borderColor: 'var(--border-input)',
            color: 'var(--text-secondary)',
          }}
        >
          <Download className="w-3.5 h-3.5" />
          Export
        </button>

        <button
          type="button"
          onClick={onImport}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap"
          style={{
            backgroundColor: 'var(--bg-button)',
            borderColor: 'var(--border-input)',
            color: 'var(--text-secondary)',
          }}
        >
          <Upload className="w-3.5 h-3.5" />
          Import
        </button>

        <button
          type="button"
          onClick={onResetMonth}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap hover:text-rose-400"
          style={{
            backgroundColor: 'var(--bg-button)',
            borderColor: 'var(--border-input)',
            color: 'var(--text-secondary)',
          }}
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear month
        </button>

        <button
          type="button"
          onClick={onOpenSync}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap"
          style={{
            backgroundColor: 'var(--bg-button)',
            borderColor: 'var(--border-input)',
            color: 'var(--text-secondary)',
          }}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Sync devices
        </button>

        <div
          className="ml-auto flex items-center gap-2 text-[11px]"
          style={{ color: 'var(--text-muted)' }}
        >
          <span className={`inline-block w-2 h-2 rounded-full ${dotColor}`} />
          <span>{syncText}</span>
        </div>
      </div>

      {/* Context Menu */}
      {ctx && (
        <div
          className="fixed z-50 min-w-[175px] rounded-lg border p-1 shadow-2xl"
          style={{
            left: ctx.x,
            top: ctx.y,
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-strong)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {ctx.day !== undefined && (
            <>
              <button
                type="button"
                onClick={() => {
                  onSetCheck(ctx.id, ctx.day!, 0.5);
                  setCtx(null);
                }}
                className="block w-full text-left px-3 py-1.5 text-xs rounded hover:bg-amber-500/15 text-amber-500"
              >
                Mark partial (50%)
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetCheck(ctx.id, ctx.day!, 1);
                  setCtx(null);
                }}
                className="block w-full text-left px-3 py-1.5 text-xs rounded"
                style={{ color: 'var(--accent-text)' }}
              >
                Mark complete (100%)
              </button>
              <div className="my-1 border-t" style={{ borderColor: 'var(--border-subtle)' }} />
            </>
          )}
          <button
            type="button"
            onClick={() => {
              onEditHabit(ctx.id);
              setCtx(null);
            }}
            className="block w-full text-left px-3 py-1.5 text-xs rounded"
            style={{ color: 'var(--text-main)' }}
          >
            Edit habit
          </button>
          <button
            type="button"
            onClick={() => {
              onMoveHabit(ctx.id, -1);
              setCtx(null);
            }}
            className="block w-full text-left px-3 py-1.5 text-xs rounded"
            style={{ color: 'var(--text-secondary)' }}
          >
            Move up
          </button>
          <button
            type="button"
            onClick={() => {
              onMoveHabit(ctx.id, 1);
              setCtx(null);
            }}
            className="block w-full text-left px-3 py-1.5 text-xs rounded"
            style={{ color: 'var(--text-secondary)' }}
          >
            Move down
          </button>
          <div className="my-1 border-t" style={{ borderColor: 'var(--border-subtle)' }} />
          <button
            type="button"
            onClick={() => {
              onDeleteHabit(ctx.id);
              setCtx(null);
            }}
            className="block w-full text-left px-3 py-1.5 text-xs rounded text-rose-500 hover:bg-rose-500/10"
          >
            Delete habit
          </button>
        </div>
      )}
    </section>
  );
};
