import React from 'react';
import { getToday } from '../lib/habitStore';
import type { MonthStats } from '../types/habit';

interface AnalyticsBarProps {
  stats: MonthStats;
  year: number;
  month: number;
  compact?: boolean;
}

export const AnalyticsBar: React.FC<AnalyticsBarProps> = ({
  stats,
  year,
  month,
  compact = false,
}) => {
  const now = getToday();
  const isNowMonth = now.y === year && now.m === month;

  return (
    <section
      className={`rounded-lg border ${
        compact ? 'p-3.5' : 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] overflow-hidden'
      }`}
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className={compact ? '' : 'px-4 py-3 min-w-0'}>
        <div className="flex items-baseline justify-between gap-4 mb-2">
          <div className="flex items-baseline gap-2.5">
            <h2
              className="text-xs font-semibold tracking-wider uppercase"
              style={{ color: 'var(--text-main)' }}
            >
              Daily Progress
            </h2>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Completion % per day
            </span>
          </div>
          {isNowMonth && (
            <span className="text-xs font-mono-num" style={{ color: 'var(--accent-text)' }}>
              Today: {Math.round(stats.daily[now.d - 1] ?? 0)}%
            </span>
          )}
        </div>

        <div className={compact ? 'overflow-x-auto tracker-scroll pb-1' : ''}>
          <div
            className="flex items-stretch gap-2 h-[88px]"
            style={compact ? { minWidth: `${stats.days * 20 + 36}px` } : undefined}
          >
            <div
              className="w-8 flex flex-col justify-between text-[10px] font-mono-num pb-4 select-none shrink-0"
              style={{ color: 'var(--text-faint)' }}
            >
              <span>100%</span>
              <span>50%</span>
              <span>0%</span>
            </div>

            <div
              className="flex-1 grid items-end gap-[3px] pt-1.5 border-t border-b relative min-w-0"
              style={{
                gridTemplateColumns: `repeat(${stats.days}, minmax(4px, 1fr))`,
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 right-0 top-[calc(50%-8px)] border-t border-dashed"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
              {stats.daily.map((val, idx) => {
                const day = idx + 1;
                const isToday = isNowMonth && day === now.d;
                const pct = Math.round(val);
                const heightPct = val > 0 ? Math.max(4, Math.min(100, val)) : 0;

                return (
                  <div
                    key={day}
                    className="h-full flex flex-col items-center justify-end gap-1 min-w-0 group"
                    title={`Day ${day}: ${pct}%`}
                  >
                    <div className="w-full flex-1 flex items-end justify-center min-h-0">
                      <div
                        className="w-full max-w-[14px] rounded-t-[2px] transition-[height,opacity] duration-150"
                        style={{
                          height: val > 0 ? `${heightPct}%` : '2px',
                          backgroundColor:
                            val > 0
                              ? isToday
                                ? 'var(--accent-bright)'
                                : 'var(--accent)'
                              : 'var(--bar-empty)',
                        }}
                      />
                    </div>
                    <span
                      className={`text-[9px] leading-none font-mono-num ${
                        isToday ? 'font-semibold' : ''
                      }`}
                      style={{ color: isToday ? 'var(--accent-text)' : 'var(--text-faint)' }}
                    >
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div
        className={
          compact
            ? 'mt-4 pt-3.5 border-t'
            : 'border-t lg:border-t-0 lg:border-l px-4 py-3 flex flex-col justify-between gap-2'
        }
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-baseline justify-between">
          <h2
            className="text-xs font-semibold tracking-wider uppercase"
            style={{ color: 'var(--text-main)' }}
          >
            Weekly Completion
          </h2>
          <span className="text-[11px]" style={{ color: 'var(--text-faint)' }}>
            To date
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {stats.weeks.map((wk, idx) => (
            <div
              key={idx}
              className="grid grid-cols-[52px_1fr_36px] items-center gap-2 text-xs"
            >
              <span style={{ color: 'var(--text-muted)' }}>Week {idx + 1}</span>
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--bar-track)' }}
              >
                <div
                  className="h-full rounded-full transition-[width] duration-200"
                  style={{ width: `${wk.pct}%`, backgroundColor: 'var(--accent)' }}
                />
              </div>
              <span
                className="text-right font-mono-num"
                style={{ color: 'var(--text-main)' }}
              >
                {wk.pct}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
