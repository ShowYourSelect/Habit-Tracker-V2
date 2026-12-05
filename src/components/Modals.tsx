import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import {
  APP_VERSION,
  GROUP_META,
  GROUP_ORDER,
  MONTHS,
  RECOMMENDED_STACK,
  getToday,
} from '../lib/habitStore';
import type {
  Habit,
  HabitGroup,
  LayoutPref,
  SyncConfig,
  SyncStatus,
  ThemeMode,
} from '../types/habit';

const modalCardStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-panel)',
  borderColor: 'var(--border-strong)',
  color: 'var(--text-main)',
};

const inputStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-input)',
  borderColor: 'var(--border-input)',
  color: 'var(--text-main)',
};

const secondaryBtnStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-button)',
  borderColor: 'var(--border-input)',
  color: 'var(--text-secondary)',
};

export const HabitModal: React.FC<{
  open: boolean;
  habit: Habit | null;
  onClose: () => void;
  onSave: (id: string | null, name: string, emoji: string, group: HabitGroup) => void;
  onDelete: (id: string) => void;
}> = ({ open, habit, onClose, onSave, onDelete }) => {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('');
  const [group, setGroup] = useState<HabitGroup>('morning');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(habit ? habit.name : '');
    setEmoji(habit ? habit.emoji : '');
    setGroup(habit ? habit.group : 'morning');
    setConfirmDelete(false);
  }, [open, habit]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = name.trim();
          if (!trimmed) return;
          onSave(habit ? habit.id : null, trimmed, emoji.trim() || '•', group);
        }}
        className="w-full max-w-[440px] rounded-xl border p-5 shadow-2xl"
        style={modalCardStyle}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{habit ? 'Edit habit' : 'Add habit'}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 opacity-70 hover:opacity-100 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <label className="block text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
          Habit name
          <input
            autoFocus
            type="text"
            maxLength={80}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Goggins: 5 pages"
            className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
            style={inputStyle}
          />
        </label>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <label className="block text-xs" style={{ color: 'var(--text-secondary)' }}>
            Icon / emoji
            <input
              type="text"
              maxLength={8}
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              placeholder="📖"
              className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
              style={inputStyle}
            />
          </label>

          <label className="block text-xs" style={{ color: 'var(--text-secondary)' }}>
            Time of day
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value as HabitGroup)}
              className="mt-1.5 w-full rounded-lg border px-2.5 py-2 text-sm focus:outline-none"
              style={inputStyle}
            >
              {GROUP_ORDER.map((g) => (
                <option key={g} value={g}>
                  {GROUP_META[g].label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div
          className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {habit && !confirmDelete && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="mr-auto rounded-lg border border-rose-500/40 px-3 py-2 text-xs text-rose-500 hover:bg-rose-500/10"
            >
              Delete
            </button>
          )}
          {habit && confirmDelete && (
            <button
              type="button"
              onClick={() => onDelete(habit.id)}
              className="mr-auto rounded-lg border border-rose-500 bg-rose-500/20 px-3 py-2 text-xs font-medium text-rose-400"
            >
              Confirm delete
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3.5 py-2 text-xs"
            style={secondaryBtnStyle}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg border px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent)',
              borderColor: 'var(--accent)',
              color: 'var(--accent-on-fill)',
            }}
          >
            Save habit
          </button>
        </div>
      </form>
    </div>
  );
};

export const OptimizeModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onApply: () => void;
}> = ({ open, onClose, onApply }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[520px] max-h-[90vh] overflow-y-auto rounded-xl border p-5 shadow-2xl"
        style={modalCardStyle}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Balanced 7-Habit Stack
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Designed for energy, discipline, and weight gain — without all-or-nothing friction.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 opacity-70 hover:opacity-100 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="divide-y border rounded-lg px-3 mb-4"
          style={{
            backgroundColor: 'var(--bg-panel-alt)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {RECOMMENDED_STACK.map((item) => (
            <div
              key={item.key}
              className="py-2.5 flex items-start gap-2.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span className="text-base leading-none mt-0.5">{item.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{item.name}</span>
                  <span className={`text-[10px] ${GROUP_META[item.group].textClass}`}>
                    {GROUP_META[item.group].label}
                  </span>
                </div>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {item.reason}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-500 mb-4">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Existing checkmarks for matching habits (Push-ups, Bedtime, Shower, Meals, Water,
            Reading, No phone) are preserved automatically.
          </span>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3.5 py-2 text-xs"
            style={secondaryBtnStyle}
          >
            Keep current list
          </button>
          <button
            type="button"
            onClick={onApply}
            className="rounded-lg border border-amber-500/60 bg-amber-500/20 px-4 py-2 text-xs font-semibold text-amber-500 hover:bg-amber-500/30"
          >
            Apply 7-habit stack
          </button>
        </div>
      </div>
    </div>
  );
};

export const SyncModal: React.FC<{
  open: boolean;
  syncConfig: SyncConfig;
  syncStatus: SyncStatus;
  syncText: string;
  onClose: () => void;
  onConnect: (token: string) => Promise<{ ok: boolean; error?: string }>;
  onSyncNow: () => void;
  onDisconnect: () => void;
}> = ({
  open,
  syncConfig,
  syncStatus,
  syncText,
  onClose,
  onConnect,
  onSyncNow,
  onDisconnect,
}) => {
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (open) {
      setToken('');
      setErr('');
      setBusy(false);
    }
  }, [open]);

  if (!open) return null;

  const connected = !!syncConfig.token;
  const lastFormatted = syncConfig.last
    ? new Date(syncConfig.last).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
    : 'never';

  const handleConnect = async () => {
    const trimmed = token.trim();
    if (!trimmed) {
      setErr('Paste your GitHub token first.');
      return;
    }
    setBusy(true);
    setErr('');
    const res = await onConnect(trimmed);
    setBusy(false);
    if (!res.ok && res.error) {
      setErr(res.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[460px] max-h-[90vh] overflow-y-auto rounded-xl border p-5 shadow-2xl"
        style={modalCardStyle}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Sync between devices</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 opacity-70 hover:opacity-100 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>
          Your habits are stored in a secret GitHub Gist in your own account. Connect another
          device with the same token and both always stay in sync.
        </p>

        {connected ? (
          <>
            <div
              className="rounded-lg border px-3 py-2.5 text-xs mb-3"
              style={{
                backgroundColor: 'var(--bg-panel-alt)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="font-medium">{syncText}</div>
              <div className="mt-1" style={{ color: 'var(--text-muted)' }}>
                Last sync: <span className="font-mono-num">{lastFormatted}</span>
              </div>
              {syncStatus.state === 'error' && syncStatus.msg && (
                <div className="text-rose-500 mt-1">{syncStatus.msg}</div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onDisconnect}
                className="mr-auto rounded-lg border border-rose-500/40 px-3 py-2 text-xs text-rose-500 hover:bg-rose-500/10"
              >
                Disconnect
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border px-3.5 py-2 text-xs"
                style={secondaryBtnStyle}
              >
                Close
              </button>
              <button
                type="button"
                onClick={onSyncNow}
                className="rounded-lg border px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent-on-fill)',
                }}
              >
                Sync now
              </button>
            </div>
          </>
        ) : (
          <>
            <ol
              className="list-decimal pl-5 space-y-1.5 text-xs mb-3"
              style={{ color: 'var(--text-secondary)' }}
            >
              <li>
                Open{' '}
                <a
                  href="https://github.com/settings/tokens/new?scopes=gist&description=Habit%20Tracker"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                  style={{ color: 'var(--accent-text)' }}
                >
                  GitHub token settings
                </a>
                , choose <b>No expiration</b>, and click <b>Generate token</b>.
              </li>
              <li>
                Copy the token (starts with{' '}
                <code
                  className="px-1 py-0.5 rounded"
                  style={{ backgroundColor: 'var(--bg-button)' }}
                >
                  ghp_
                </code>
                ) and paste it below.
              </li>
              <li>Paste the same token on your Mac or phone.</li>
            </ol>

            <label className="block text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>
              GitHub token
              <input
                type="password"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="ghp_…"
                className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                style={inputStyle}
              />
            </label>

            {err && <div className="text-xs text-rose-500 mb-3">{err}</div>}

            <div className="flex justify-end gap-2 mt-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border px-3.5 py-2 text-xs"
                style={secondaryBtnStyle}
              >
                Close
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConnect}
                className="rounded-lg border px-4 py-2 text-xs font-semibold disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--accent)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent-on-fill)',
                }}
              >
                {busy ? 'Connecting…' : 'Connect'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export const ConfirmModal: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, message, confirmLabel, danger = true, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="w-full max-w-[400px] rounded-xl border p-5 shadow-2xl"
        style={modalCardStyle}
      >
        <h2 className="text-base font-semibold mb-2">{title}</h2>
        <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
          {message}
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border px-3.5 py-2 text-xs"
            style={secondaryBtnStyle}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
              danger ? 'border-rose-500/60 bg-rose-500/20 text-rose-500' : ''
            }`}
            style={
              danger
                ? undefined
                : {
                    backgroundColor: 'var(--accent)',
                    borderColor: 'var(--accent)',
                    color: 'var(--accent-on-fill)',
                  }
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const MonthSheet: React.FC<{
  open: boolean;
  year: number;
  month: number;
  onClose: () => void;
  onSelectMonth: (year: number, month: number) => void;
}> = ({ open, year, month, onClose, onSelectMonth }) => {
  const [sheetYear, setSheetYear] = useState(year);
  useEffect(() => {
    if (open) setSheetYear(year);
  }, [open, year]);

  if (!open) return null;
  const now = getToday();

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/75"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[540px] rounded-t-2xl border p-5 pb-[calc(24px+env(safe-area-inset-bottom,0px))] shadow-2xl"
        style={modalCardStyle}
      >
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => setSheetYear((y) => y - 1)}
            className="w-10 h-10 rounded-lg text-xl"
          >
            ‹
          </button>
          <strong className="text-lg font-mono-num">{sheetYear}</strong>
          <button
            type="button"
            onClick={() => setSheetYear((y) => y + 1)}
            className="w-10 h-10 rounded-lg text-xl"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {MONTHS.map((mName, idx) => {
            const active = sheetYear === year && idx === month;
            return (
              <button
                key={mName}
                type="button"
                onClick={() => {
                  onSelectMonth(sheetYear, idx);
                  onClose();
                }}
                className="py-3 rounded-xl border text-sm"
                style={
                  active
                    ? {
                        borderColor: 'var(--accent)',
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--text-main)',
                        fontWeight: 600,
                      }
                    : {
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-panel-alt)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {mName.slice(0, 3)}
              </button>
            );
          })}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onSelectMonth(now.y, now.m);
              onClose();
            }}
            className="rounded-lg border px-4 py-2 text-xs"
            style={secondaryBtnStyle}
          >
            Today
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-4 py-2 text-xs"
            style={secondaryBtnStyle}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export const MoreSheet: React.FC<{
  open: boolean;
  syncText: string;
  layoutPref: LayoutPref;
  theme: ThemeMode;
  canInstallPWA: boolean;
  onClose: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onOpenSnapshot: () => void;
  onOpenSync: () => void;
  onOpenOptimize: () => void;
  onExport: () => void;
  onImport: () => void;
  onResetMonth: () => void;
  onCycleLayout: () => void;
  onCheckUpdates: () => void;
  onInstallPWA: () => void;
}> = ({
  open,
  syncText,
  layoutPref,
  theme,
  canInstallPWA,
  onClose,
  onChangeTheme,
  onOpenSnapshot,
  onOpenSync,
  onOpenOptimize,
  onExport,
  onImport,
  onResetMonth,
  onCycleLayout,
  onCheckUpdates,
  onInstallPWA,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/75"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[540px] max-h-[85vh] overflow-y-auto rounded-t-2xl border p-5 pb-[calc(24px+env(safe-area-inset-bottom,0px))] shadow-2xl"
        style={modalCardStyle}
      >
        <div className="flex items-center justify-between mb-3">
          <strong className="text-lg">Menu</strong>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 flex items-center justify-center rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme switcher */}
        <div className="mb-3">
          <div className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
            Theme
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['blue', 'black', 'white'] as ThemeMode[]).map((t) => {
              const active = theme === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onChangeTheme(t)}
                  className="py-2.5 rounded-xl border text-xs font-semibold capitalize"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent)',
                          borderColor: 'var(--accent)',
                          color: 'var(--accent-on-fill)',
                        }
                      : secondaryBtnStyle
                  }
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSnapshot();
            }}
            className="text-left p-3.5 rounded-xl border text-sm font-medium"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--text-main)',
            }}
          >
            Snap Result (PNG)
            <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Save monthly habits, average sleep & mood card
            </span>
          </button>
          {canInstallPWA && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onInstallPWA();
              }}
              className="text-left p-3.5 rounded-xl border text-sm"
              style={secondaryBtnStyle}
            >
              Install Habit Tracker App
              <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Add to home screen for offline use
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenOptimize();
            }}
            className="text-left p-3.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-sm text-amber-500"
          >
            Optimize habit list (7-habit stack)
            <span className="block text-xs opacity-80 mt-0.5">
              Keep checkmarks, remove overload
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSync();
            }}
            className="text-left p-3.5 rounded-xl border text-sm"
            style={secondaryBtnStyle}
          >
            Sync between devices
            <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {syncText}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onExport();
            }}
            className="text-left p-3.5 rounded-xl border text-sm"
            style={secondaryBtnStyle}
          >
            Export data
            <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Save a JSON backup
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onImport();
            }}
            className="text-left p-3.5 rounded-xl border text-sm"
            style={secondaryBtnStyle}
          >
            Import data
            <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Restore from JSON backup
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onCycleLayout();
            }}
            className="text-left p-3.5 rounded-xl border text-sm"
            style={secondaryBtnStyle}
          >
            Layout: {layoutPref}
            <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Auto, Phone or Desktop
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onCheckUpdates();
            }}
            className="text-left p-3.5 rounded-xl border text-sm"
            style={secondaryBtnStyle}
          >
            Check for updates
            <span className="block text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Version {APP_VERSION}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onResetMonth();
            }}
            className="text-left p-3.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-sm text-rose-500"
          >
            Clear this month
          </button>
        </div>
      </div>
    </div>
  );
};

export const IOSInstallModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[360px] rounded-xl border p-5 shadow-2xl"
        style={modalCardStyle}
      >
        <h2 className="text-base font-semibold mb-2">Install on iPhone / iPad</h2>
        <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
          1. Tap the <b>Share</b> button in Safari toolbar.
          <br />
          2. Scroll down and tap <b>Add to Home Screen</b>.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-lg border py-2 text-xs"
          style={secondaryBtnStyle}
        >
          Close
        </button>
      </div>
    </div>
  );
};
