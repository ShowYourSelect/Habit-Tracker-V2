import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DesktopView } from './components/DesktopView';
import { MobileView } from './components/MobileView';
import {
  ConfirmModal,
  HabitModal,
  IOSInstallModal,
  MonthSheet,
  MoreSheet,
  OptimizeModal,
  SyncModal,
} from './components/Modals';
import { ResultModal } from './components/ResultModal';
import { SplashScreen } from './components/SplashScreen';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import {
  SyncError,
  loadSyncConfig,
  runGistSync,
  saveSyncConfig,
} from './lib/gistSync';
import {
  LS_KEYS,
  MONTHS,
  applyRecommendedPreset,
  computeMonthStats,
  daysInMonth,
  exportLegacyBackup,
  extractHabits,
  getMaxTs,
  getMood,
  getOrCreateDeviceId,
  getToday,
  importLegacyBackup,
  loadLocalItems,
  lsGet,
  lsSet,
  persistLocalItems,
  tombValue,
  ymKey,
} from './lib/habitStore';
import type {
  CheckValue,
  HabitGroup,
  ItemsMap,
  LayoutPref,
  LegacyBackup,
  MobileTab,
  SyncConfig,
  SyncStatus,
  ThemeMode,
} from './types/habit';

function detectViewportPhone(): boolean {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  return w <= 760 || (coarse && h <= 500 && w <= 1000);
}

function loadTheme(): ThemeMode {
  const raw = lsGet(LS_KEYS.theme);
  if (raw === 'blue' || raw === 'black' || raw === 'white') return raw;
  return 'blue';
}

export default function App() {
  const deviceId = useMemo(() => getOrCreateDeviceId(), []);
  const [showSplash, setShowSplash] = useState(true);
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [items, setItems] = useState<ItemsMap>(() => {
    const initial = loadLocalItems();
    persistLocalItems(initial);
    return initial;
  });

  const now0 = getToday();
  const [view, setView] = useState({ year: now0.y, month: now0.m });
  const [selectedDay, setSelectedDay] = useState(now0.d);
  const [activeTab, setActiveTab] = useState<MobileTab>('day');
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [groupByTime, setGroupByTime] = useState<boolean>(
    () => lsGet('ht2-group') !== '0'
  );
  const [layoutPref, setLayoutPref] = useState<LayoutPref>(
    () => (lsGet(LS_KEYS.layout) as LayoutPref) || 'auto'
  );
  const [isNarrowPhone, setIsNarrowPhone] = useState(() => detectViewportPhone());
  const [saveFailed, setSaveFailed] = useState(false);

  const [syncConfig, setSyncConfig] = useState<SyncConfig>(() => loadSyncConfig());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => ({
    state: loadSyncConfig().token ? 'pending' : 'off',
    msg: '',
  }));

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  // Modals
  const [habitModal, setHabitModal] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [optimizeModalOpen, setOptimizeModalOpen] = useState(false);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [monthSheetOpen, setMonthSheetOpen] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [iosModalOpen, setIosModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    onConfirm: () => {},
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastTsRef = useRef<number>(getMaxTs(items));
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const syncConfigRef = useRef(syncConfig);
  syncConfigRef.current = syncConfig;
  const syncBusyRef = useRef(false);
  const syncAgainRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const canInstallPWA = !isInstalled && (isInstallable || isIOS);

  // Sync theme attribute to <html>
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('dark', theme !== 'white');
    lsSet(LS_KEYS.theme, theme);
  }, [theme]);

  const nextStamp = useCallback(() => {
    lastTsRef.current = Math.max(Date.now(), lastTsRef.current + 1);
    return lastTsRef.current;
  }, []);

  const syncNow = useCallback(
    async (overrideCfg?: SyncConfig): Promise<{ ok: boolean; error?: string }> => {
      const cfg = overrideCfg || syncConfigRef.current;
      if (!cfg.token) return { ok: false };
      if (syncBusyRef.current) {
        syncAgainRef.current = true;
        return { ok: false };
      }

      syncBusyRef.current = true;
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
      setSyncStatus({ state: 'syncing', msg: '' });

      try {
        const res = await runGistSync(cfg, itemsRef.current);
        lastTsRef.current = Math.max(lastTsRef.current, res.maxT);
        setSyncConfig(res.cfg);
        syncConfigRef.current = res.cfg;
        if (res.changedLocal) {
          setItems(res.items);
          itemsRef.current = res.items;
          setSaveFailed(!persistLocalItems(res.items));
        }
        setSyncStatus({ state: 'ok', msg: '' });
        return { ok: true };
      } catch (err) {
        if (err instanceof SyncError && err.kind === 'net') {
          setSyncStatus({ state: 'offline', msg: '' });
          return { ok: false, error: 'Offline' };
        }
        const msg = err instanceof Error ? err.message : 'Sync failed';
        setSyncStatus({ state: 'error', msg });
        return { ok: false, error: msg };
      } finally {
        syncBusyRef.current = false;
        if (syncAgainRef.current) {
          syncAgainRef.current = false;
          syncTimerRef.current = window.setTimeout(() => {
            void syncNow();
          }, 300);
        }
      }
    },
    []
  );

  const scheduleSync = useCallback(
    (delay = 1500) => {
      if (!syncConfigRef.current.token) return;
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
      if (!syncBusyRef.current) setSyncStatus({ state: 'pending', msg: '' });
      syncTimerRef.current = window.setTimeout(() => {
        void syncNow();
      }, delay);
    },
    [syncNow]
  );

  const commitItems = useCallback(
    (updater: (prev: ItemsMap) => ItemsMap) => {
      const next = updater(itemsRef.current);
      itemsRef.current = next;
      setItems(next);
      setSaveFailed(!persistLocalItems(next));
      scheduleSync();
    },
    [scheduleSync]
  );

  useEffect(() => {
    const onResize = () => setIsNarrowPhone(detectViewportPhone());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHabitModal({ open: false, id: null });
        setSyncModalOpen(false);
        setOptimizeModalOpen(false);
        setResultModalOpen(false);
        setMonthSheetOpen(false);
        setMoreSheetOpen(false);
        setIosModalOpen(false);
        setConfirmState((prev) => ({ ...prev, open: false }));
      }
    };
    const onVis = () => {
      if (!document.hidden && syncConfigRef.current.token) void syncNow();
    };
    const onOnline = () => {
      if (syncConfigRef.current.token) void syncNow();
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('online', onOnline);
    const interval = window.setInterval(() => {
      if (syncConfigRef.current.token && !document.hidden && !syncBusyRef.current) {
        void syncNow();
      }
    }, 30000);

    if (syncConfigRef.current.token) void syncNow();

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('online', onOnline);
      window.clearInterval(interval);
    };
  }, [syncNow]);

  const stats = useMemo(
    () => computeMonthStats(items, view.year, view.month),
    [items, view.year, view.month]
  );

  const formatSyncText = (short: boolean) => {
    switch (syncStatus.state) {
      case 'off':
        return short
          ? 'Sync off'
          : saveFailed
            ? 'Could not save on this device'
            : 'Saved locally · sync off';
      case 'pending':
        return short ? 'Saved' : 'Saved · syncing…';
      case 'syncing':
        return short ? 'Syncing…' : 'Syncing…';
      case 'ok':
        return short
          ? 'Synced'
          : `Synced · ${new Date(syncConfig.last).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}`;
      case 'offline':
        return short ? 'Offline' : 'Offline · will sync later';
      default:
        return short ? 'Sync error' : `Sync error: ${syncStatus.msg}`;
    }
  };

  const handleChangeMonth = (year: number, month: number) => {
    let y = year;
    let m = month;
    while (m < 0) {
      m += 12;
      y--;
    }
    while (m > 11) {
      m -= 12;
      y++;
    }
    setView({ year: y, month: m });
    const now = getToday();
    setSelectedDay((prev) =>
      now.y === y && now.m === m ? now.d : Math.min(prev || 1, daysInMonth(y, m))
    );
  };

  const handleSetCheck = (hid: string, day: number, val: CheckValue) => {
    const ym = ymKey(view.year, view.month);
    const t = nextStamp();
    commitItems((prev) => ({
      ...prev,
      [`c:${ym}:${hid}:${day}`]: { v: val, t, d: deviceId },
    }));
  };

  const handleCycleMood = (day: number) => {
    const ym = ymKey(view.year, view.month);
    const cur = getMood(itemsRef.current, ym, day);
    const next = (cur % 5) + 1;
    const t = nextStamp();
    commitItems((prev) => ({
      ...prev,
      [`m:${ym}:${day}`]: { v: next, t, d: deviceId },
    }));
  };

  const handleSetMood = (day: number, mood: number) => {
    const ym = ymKey(view.year, view.month);
    const t = nextStamp();
    commitItems((prev) => ({
      ...prev,
      [`m:${ym}:${day}`]: { v: mood, t, d: deviceId },
    }));
  };

  const handleSaveSleep = (day: number, hours: number | null) => {
    const ym = ymKey(view.year, view.month);
    const t = nextStamp();
    commitItems((prev) => ({
      ...prev,
      [`s:${ym}:${day}`]: { v: hours, t, d: deviceId },
    }));
  };

  const handleSaveHabit = (
    id: string | null,
    name: string,
    emoji: string,
    group: HabitGroup
  ) => {
    const t = nextStamp();
    commitItems((prev) => {
      const hs = extractHabits(prev);
      const nextOrder = hs.reduce((mx, h) => Math.max(mx, h.order), -1) + 1;
      if (id) {
        const cur = hs.find((h) => h.id === id);
        return {
          ...prev,
          [`h:${id}`]: {
            v: { e: emoji, n: name, o: cur ? cur.order : nextOrder, g: group },
            t,
            d: deviceId,
          },
        };
      }
      const nid = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      return {
        ...prev,
        [`h:${nid}`]: {
          v: { e: emoji, n: name, o: nextOrder, g: group },
          t,
          d: deviceId,
        },
      };
    });
    setHabitModal({ open: false, id: null });
    showToast('Habit saved');
  };

  const handleDeleteHabit = (id: string) => {
    const t = nextStamp();
    commitItems((prev) => {
      const next = { ...prev, [`h:${id}`]: { v: null, t, d: deviceId } };
      for (const k of Object.keys(next)) {
        if (k.startsWith('c:') && k.split(':')[2] === id && Number(next[k].v) > 0) {
          next[k] = { v: 0, t, d: deviceId };
        }
      }
      return next;
    });
    setHabitModal({ open: false, id: null });
    showToast('Habit deleted');
  };

  const handleMoveHabit = (id: string, dir: -1 | 1) => {
    const t = nextStamp();
    commitItems((prev) => {
      const hs = extractHabits(prev);
      const idx = hs.findIndex((h) => h.id === id);
      const swapIdx = idx + dir;
      if (idx < 0 || swapIdx < 0 || swapIdx >= hs.length) return prev;
      const a = hs[idx];
      const b = hs[swapIdx];
      return {
        ...prev,
        [`h:${a.id}`]: {
          v: { e: a.emoji, n: a.name, o: b.order, g: a.group },
          t,
          d: deviceId,
        },
        [`h:${b.id}`]: {
          v: { e: b.emoji, n: b.name, o: a.order, g: b.group },
          t,
          d: deviceId,
        },
      };
    });
  };

  const handleExport = () => {
    const backup = exportLegacyBackup(items, view);
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habit-tracker-${view.year}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    showToast('Backup exported');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const inc = JSON.parse(await file.text()) as LegacyBackup;
      if (!Array.isArray(inc.habits) || !inc.data || typeof inc.data !== 'object') {
        throw new Error('Invalid format');
      }
      setConfirmState({
        open: true,
        title: 'Import backup',
        message: 'Replace the current tracker data with data from this JSON file?',
        confirmLabel: 'Import',
        danger: false,
        onConfirm: () => {
          const t = nextStamp();
          commitItems((prev) => importLegacyBackup(inc, prev, t, deviceId));
          setConfirmState((prev) => ({ ...prev, open: false }));
          showToast('Backup imported');
        },
      });
    } catch {
      showToast('Invalid Habit Tracker JSON backup file');
    }
  };

  const handleResetMonth = () => {
    setConfirmState({
      open: true,
      title: `Clear ${MONTHS[view.month]} ${view.year}`,
      message: `Clear all habit checks, mood, and sleep logs for ${MONTHS[view.month]} ${view.year}?`,
      confirmLabel: 'Clear month',
      danger: true,
      onConfirm: () => {
        const ym = ymKey(view.year, view.month);
        const t = nextStamp();
        commitItems((prev) => {
          const next = { ...prev };
          for (const k of Object.keys(next)) {
            const p = k.split(':');
            if (p[0] !== 'h' && p[1] === ym && next[k].v !== 0 && next[k].v !== null) {
              next[k] = { v: tombValue(k), t, d: deviceId };
            }
          }
          return next;
        });
        setConfirmState((prev) => ({ ...prev, open: false }));
        showToast('Month cleared');
      },
    });
  };

  const handleApplyOptimize = () => {
    const t = nextStamp();
    let kept = 0;
    commitItems((prev) => {
      const res = applyRecommendedPreset(prev, t, deviceId);
      kept = res.keptChecks;
      return res.nextItems;
    });
    setOptimizeModalOpen(false);
    showToast(
      kept > 0
        ? `7-habit stack applied · ${kept} checkmarks preserved`
        : '7-habit stack applied'
    );
  };

  const handleConnectSync = async (token: string) => {
    const nextCfg: SyncConfig = { token, gistId: '', last: 0 };
    saveSyncConfig(nextCfg);
    setSyncConfig(nextCfg);
    syncConfigRef.current = nextCfg;
    const res = await syncNow(nextCfg);
    if (res.ok) {
      setSyncModalOpen(false);
      showToast('Connected. Everything is synced.');
      return { ok: true };
    }
    if (res.error === 'Offline') {
      return { ok: false, error: 'Device is offline. Will sync once online.' };
    }
    const emptyCfg: SyncConfig = { token: '', gistId: '', last: 0 };
    saveSyncConfig(emptyCfg);
    setSyncConfig(emptyCfg);
    syncConfigRef.current = emptyCfg;
    setSyncStatus({ state: 'off', msg: '' });
    return {
      ok: false,
      error: `${res.error || 'Could not connect'}. Check the token and try again.`,
    };
  };

  const handleDisconnectSync = () => {
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    const emptyCfg: SyncConfig = { token: '', gistId: '', last: 0 };
    saveSyncConfig(emptyCfg);
    setSyncConfig(emptyCfg);
    syncConfigRef.current = emptyCfg;
    setSyncStatus({ state: 'off', msg: '' });
    setSyncModalOpen(false);
    showToast('Sync disconnected on this device');
  };

  const handleCycleLayout = () => {
    const order: LayoutPref[] = ['auto', 'phone', 'desktop'];
    const next = order[(order.indexOf(layoutPref) + 1) % 3];
    setLayoutPref(next);
    lsSet(LS_KEYS.layout, next);
    showToast(`Layout: ${next}`);
  };

  const handleCheckUpdates = async () => {
    showToast('Checking for updates…');
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.update();
      }
    } catch {
      // ignore SW error
    }
    window.setTimeout(() => window.location.reload(), 450);
  };

  const handleInstallPWA = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setIosModalOpen(true);
    }
  };

  const isPhone =
    layoutPref === 'phone' || (layoutPref === 'auto' && isNarrowPhone);
  const editingHabit = habitModal.id
    ? stats.habits.find((h) => h.id === habitModal.id) || null
    : null;

  return (
    <div className="min-h-screen">
      <SplashScreen visible={showSplash} onFinish={() => setShowSplash(false)} />

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={handleImportFile}
      />

      {isPhone ? (
        <MobileView
          items={items}
          stats={stats}
          year={view.year}
          month={view.month}
          selectedDay={selectedDay}
          activeTab={activeTab}
          theme={theme}
          syncStatus={syncStatus}
          syncShortText={formatSyncText(true)}
          onChangeTheme={(next) => {
            setTheme(next);
            showToast(`Theme: ${next}`);
          }}
          onSelectDay={setSelectedDay}
          onChangeTab={setActiveTab}
          onChangeMonth={handleChangeMonth}
          onOpenMonthSheet={() => setMonthSheetOpen(true)}
          onOpenMoreSheet={() => setMoreSheetOpen(true)}
          onOpenSync={() => setSyncModalOpen(true)}
          onOpenSnapshot={() => setResultModalOpen(true)}
          onSetCheck={handleSetCheck}
          onEditHabit={(id) => setHabitModal({ open: true, id })}
          onAddHabit={() => setHabitModal({ open: true, id: null })}
          onSetMood={handleSetMood}
          onCycleMood={handleCycleMood}
          onSaveSleep={handleSaveSleep}
        />
      ) : (
        <DesktopView
          items={items}
          stats={stats}
          year={view.year}
          month={view.month}
          selectedHabitId={selectedHabitId}
          groupByTime={groupByTime}
          layoutPref={layoutPref}
          theme={theme}
          syncStatus={syncStatus}
          syncText={formatSyncText(false)}
          canInstallPWA={canInstallPWA}
          onInstallPWA={handleInstallPWA}
          onChangeTheme={(next) => {
            setTheme(next);
            showToast(`Theme: ${next}`);
          }}
          onChangeMonth={handleChangeMonth}
          onSelectHabit={setSelectedHabitId}
          onToggleGroupByTime={() => {
            setGroupByTime((prev) => {
              const next = !prev;
              lsSet('ht2-group', next ? '1' : '0');
              return next;
            });
          }}
          onSetCheck={handleSetCheck}
          onCycleMood={handleCycleMood}
          onSaveSleep={handleSaveSleep}
          onEditHabit={(id) => setHabitModal({ open: true, id })}
          onAddHabit={() => setHabitModal({ open: true, id: null })}
          onOpenOptimize={() => setOptimizeModalOpen(true)}
          onOpenSnapshot={() => setResultModalOpen(true)}
          onExport={handleExport}
          onImport={() => fileInputRef.current?.click()}
          onResetMonth={handleResetMonth}
          onOpenSync={() => setSyncModalOpen(true)}
          onMoveHabit={handleMoveHabit}
          onDeleteHabit={(id) => {
            const h = stats.habits.find((x) => x.id === id);
            if (!h) return;
            setConfirmState({
              open: true,
              title: 'Delete habit',
              message: `Delete “${h.name}” and its saved checkmarks?`,
              confirmLabel: 'Delete',
              danger: true,
              onConfirm: () => {
                handleDeleteHabit(id);
                setConfirmState((prev) => ({ ...prev, open: false }));
              },
            });
          }}
          onCycleLayout={handleCycleLayout}
          onCheckUpdates={handleCheckUpdates}
        />
      )}

      {/* Modals & Sheets */}
      <HabitModal
        open={habitModal.open}
        habit={editingHabit}
        onClose={() => setHabitModal({ open: false, id: null })}
        onSave={handleSaveHabit}
        onDelete={handleDeleteHabit}
      />

      <OptimizeModal
        open={optimizeModalOpen}
        onClose={() => setOptimizeModalOpen(false)}
        onApply={handleApplyOptimize}
      />

      <ResultModal
        open={resultModalOpen}
        items={items}
        stats={stats}
        year={view.year}
        month={view.month}
        theme={theme}
        onClose={() => setResultModalOpen(false)}
        onToast={showToast}
      />

      <SyncModal
        open={syncModalOpen}
        syncConfig={syncConfig}
        syncStatus={syncStatus}
        syncText={formatSyncText(false)}
        onClose={() => setSyncModalOpen(false)}
        onConnect={handleConnectSync}
        onSyncNow={() => void syncNow()}
        onDisconnect={handleDisconnectSync}
      />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        danger={confirmState.danger}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />

      <MonthSheet
        open={monthSheetOpen}
        year={view.year}
        month={view.month}
        onClose={() => setMonthSheetOpen(false)}
        onSelectMonth={handleChangeMonth}
      />

      <MoreSheet
        open={moreSheetOpen}
        syncText={formatSyncText(false)}
        layoutPref={layoutPref}
        theme={theme}
        canInstallPWA={canInstallPWA}
        onClose={() => setMoreSheetOpen(false)}
        onChangeTheme={(next) => {
          setTheme(next);
          showToast(`Theme: ${next}`);
        }}
        onOpenSnapshot={() => setResultModalOpen(true)}
        onOpenSync={() => setSyncModalOpen(true)}
        onOpenOptimize={() => setOptimizeModalOpen(true)}
        onExport={handleExport}
        onImport={() => fileInputRef.current?.click()}
        onResetMonth={handleResetMonth}
        onCycleLayout={handleCycleLayout}
        onCheckUpdates={handleCheckUpdates}
        onInstallPWA={handleInstallPWA}
      />

      <IOSInstallModal open={iosModalOpen} onClose={() => setIosModalOpen(false)} />

      {/* Offline indicator */}
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 rounded-lg border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-200 shadow-lg backdrop-blur-sm">
          Offline mode · changes saved locally
        </div>
      )}

      {/* Toast notice */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 rounded-lg border px-3.5 py-2 text-xs font-medium shadow-xl"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--accent)',
            color: 'var(--text-main)',
          }}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
