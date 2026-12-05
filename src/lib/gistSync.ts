import type { ItemsMap, SyncConfig } from '../types/habit';
import { LS_KEYS, lsJSON, lsSet, sanitizeItems } from './habitStore';

export const SYNC_FILE = 'habit-tracker-sync.json';

export class SyncError extends Error {
  kind: string;
  constructor(msg: string, kind: string) {
    super(msg);
    this.kind = kind;
  }
}

export function loadSyncConfig(): SyncConfig {
  return Object.assign({ token: '', gistId: '', last: 0 }, lsJSON<Partial<SyncConfig>>(LS_KEYS.sync, {}));
}

export function saveSyncConfig(cfg: SyncConfig) {
  lsSet(LS_KEYS.sync, JSON.stringify(cfg));
}

async function ghFetch(token: string, path: string, opts: { method?: string; body?: string } = {}) {
  let res: Response;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
  };
  if (opts.body) {
    headers['Content-Type'] = 'application/json';
  }
  try {
    res = await fetch(`https://api.github.com${path}`, {
      method: opts.method || 'GET',
      cache: 'no-store',
      body: opts.body,
      headers,
    });
  } catch {
    throw new SyncError('Offline', 'net');
  }

  if (res.status === 401) throw new SyncError('GitHub rejected the token', 'auth');
  if (res.status === 403 || res.status === 429) {
    throw new SyncError('GitHub refused the request (limit or token permissions)', 'limit');
  }
  if (res.status === 404) throw new SyncError('Not found', '404');
  if (!res.ok) throw new SyncError(`GitHub error ${res.status}`, 'http');
  return res.status === 204 ? null : res.json();
}

export function compactItems(src: ItemsMap): ItemsMap {
  const limit = Date.now() - 45 * 24 * 3600 * 1000;
  const out: ItemsMap = {};
  for (const k in src) {
    const e = src[k];
    if ((e.v === 0 || e.v === null) && k[0] !== 'h' && e.t < limit) continue;
    out[k] = e;
  }
  return out;
}

const makeSyncDoc = (items: ItemsMap) =>
  JSON.stringify({ app: 'habit-tracker', v: 2, updated: Date.now(), items });

export function mergeItems(local: ItemsMap, remote: ItemsMap): {
  items: ItemsMap;
  changedLocal: boolean;
  needsPush: boolean;
  maxT: number;
} {
  const out: ItemsMap = {};
  let changedLocal = false;
  let needsPush = false;
  let maxT = 0;

  for (const k of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    const a = local[k];
    const b = remote[k];
    let win;
    if (!a) {
      win = b;
      changedLocal = true;
    } else if (!b) {
      win = a;
      needsPush = true;
    } else {
      const cmp = a.t - b.t || (a.d > b.d ? 1 : a.d < b.d ? -1 : 0);
      if (cmp > 0) {
        win = a;
        needsPush = true;
      } else if (cmp < 0) {
        win = b;
        changedLocal = true;
      } else {
        win = a;
      }
    }
    out[k] = win;
    if (win.t > maxT) maxT = win.t;
  }

  return { items: out, changedLocal, needsPush, maxT };
}

async function ensureGist(cfg: SyncConfig, items: ItemsMap): Promise<SyncConfig> {
  if (cfg.gistId) return cfg;
  let best: { id: string; created_at: string } | null = null;
  for (let page = 1; page <= 10; page++) {
    const list = (await ghFetch(cfg.token, `/gists?per_page=100&page=${page}`)) as Array<{
      id: string;
      created_at: string;
      files?: Record<string, unknown>;
    }>;
    for (const g of list) {
      if (g.files && g.files[SYNC_FILE] && (!best || g.created_at < best.created_at)) {
        best = g;
      }
    }
    if (list.length < 100) break;
  }
  if (best) {
    const nextCfg = { ...cfg, gistId: best.id };
    saveSyncConfig(nextCfg);
    return nextCfg;
  }
  const created = (await ghFetch(cfg.token, '/gists', {
    method: 'POST',
    body: JSON.stringify({
      description: 'Habit Tracker sync data (safe to keep, please do not edit)',
      public: false,
      files: { [SYNC_FILE]: { content: makeSyncDoc(compactItems(items)) } },
    }),
  })) as { id: string };
  const nextCfg = { ...cfg, gistId: created.id };
  saveSyncConfig(nextCfg);
  return nextCfg;
}

async function pullRemote(cfg: SyncConfig): Promise<ItemsMap | null> {
  const g = (await ghFetch(cfg.token, `/gists/${cfg.gistId}`)) as {
    files?: Record<string, { content?: string; truncated?: boolean; raw_url?: string }>;
  };
  const f = g.files && g.files[SYNC_FILE];
  if (!f) return null;
  let text = f.content;
  if ((f.truncated || text == null) && f.raw_url) {
    const r = await fetch(f.raw_url, { cache: 'no-store' });
    text = await r.text();
  }
  if (!text || !text.trim()) return null;
  let doc: { items?: unknown };
  try {
    doc = JSON.parse(text);
  } catch {
    throw new SyncError('Sync file is damaged', 'data');
  }
  if (!doc || typeof doc.items !== 'object') {
    throw new SyncError('Sync file is damaged', 'data');
  }
  return sanitizeItems(doc.items);
}

export async function runGistSync(
  cfg: SyncConfig,
  localItems: ItemsMap
): Promise<{
  ok: boolean;
  cfg: SyncConfig;
  items: ItemsMap;
  changedLocal: boolean;
  maxT: number;
}> {
  let workingCfg = { ...cfg };
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      workingCfg = await ensureGist(workingCfg, localItems);
      const remote = await pullRemote(workingCfg);
      const res = mergeItems(localItems, remote || {});
      let finalItems = res.items;
      if (res.needsPush || !remote) {
        finalItems = compactItems(res.items);
        await ghFetch(workingCfg.token, `/gists/${workingCfg.gistId}`, {
          method: 'PATCH',
          body: JSON.stringify({ files: { [SYNC_FILE]: { content: makeSyncDoc(finalItems) } } }),
        });
      }
      workingCfg = { ...workingCfg, last: Date.now() };
      saveSyncConfig(workingCfg);
      return {
        ok: true,
        cfg: workingCfg,
        items: finalItems,
        changedLocal: res.changedLocal,
        maxT: res.maxT,
      };
    } catch (err) {
      if (err instanceof SyncError && err.kind === '404' && workingCfg.gistId && attempt === 0) {
        workingCfg = { ...workingCfg, gistId: '' };
        saveSyncConfig(workingCfg);
        continue;
      }
      throw err;
    }
  }
  throw new SyncError('Sync failed', 'http');
}
