import React, { useEffect, useState } from 'react';
import { Camera, Copy, Download, X } from 'lucide-react';
import { MONTHS, computeWellnessSummary, pad2 } from '../lib/habitStore';
import { renderResultSnapshotDataUrl } from '../lib/resultSnapshot';
import type { ItemsMap, MonthStats, ThemeMode } from '../types/habit';

interface ResultModalProps {
  open: boolean;
  items: ItemsMap;
  stats: MonthStats;
  year: number;
  month: number;
  theme: ThemeMode;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  open,
  items,
  stats,
  year,
  month,
  theme,
  onClose,
  onToast,
}) => {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [rendering, setRendering] = useState(false);

  const wellness = computeWellnessSummary(items, stats);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setRendering(true);
    renderResultSnapshotDataUrl(stats, wellness, year, month, theme)
      .then((url) => {
        if (!cancelled) {
          setImageUrl(url);
          setRendering(false);
        }
      })
      .catch(() => {
        if (!cancelled) setRendering(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, items, year, month, theme]);

  if (!open) return null;

  const filename = `habit-result-${year}-${pad2(month + 1)}.png`;

  const handleDownload = () => {
    if (!imageUrl) return;
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onToast('Snapshot saved as PNG');
  };

  const handleCopy = async () => {
    if (!imageUrl) return;
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        onToast('Result image copied to clipboard');
        return;
      }
      handleDownload();
    } catch {
      handleDownload();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[780px] max-h-[92vh] overflow-y-auto rounded-xl border p-4 sm:p-5 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-main)',
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-base sm:text-lg font-semibold">
              Monthly Result · {MONTHS[month]} {year}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg opacity-70 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary pill-free strip */}
        <div
          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs mb-3 pb-3 border-b"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
        >
          <span>
            Checks: <strong className="font-mono-num" style={{ color: 'var(--text-main)' }}>{stats.done}/{stats.elapsedTotal}</strong>
          </span>
          <span>·</span>
          <span>
            Avg Sleep:{' '}
            <strong className="font-mono-num" style={{ color: 'var(--text-main)' }}>
              {wellness.avgSleep !== null ? `${wellness.avgSleep}h` : '—'}
            </strong>
          </span>
          <span>·</span>
          <span>
            Avg Mood:{' '}
            <strong className="font-mono-num" style={{ color: 'var(--text-main)' }}>
              {wellness.avgMood !== null ? `${wellness.avgMood}/5` : '—'}
            </strong>
          </span>
          <span>·</span>
          <span>{wellness.sleepInsight}</span>
        </div>

        {/* Preview */}
        <div
          className="rounded-lg border overflow-hidden mb-4 flex items-center justify-center min-h-[240px]"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-canvas)',
          }}
        >
          {rendering ? (
            <div className="text-xs py-12" style={{ color: 'var(--text-muted)' }}>
              Rendering snapshot…
            </div>
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt={`${MONTHS[month]} ${year} Habit Result`}
              className="w-full h-auto block"
            />
          ) : (
            <div className="text-xs py-12" style={{ color: 'var(--text-muted)' }}>
              Could not generate preview.
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3.5 py-2 text-xs"
            style={{
              backgroundColor: 'var(--bg-button)',
              borderColor: 'var(--border-input)',
              color: 'var(--text-secondary)',
            }}
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!imageUrl || rendering}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium disabled:opacity-50"
            style={{
              backgroundColor: 'var(--bg-button)',
              borderColor: 'var(--border-input)',
              color: 'var(--text-main)',
            }}
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Image
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!imageUrl || rendering}
            className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold disabled:opacity-50"
            style={{
              backgroundColor: 'var(--accent)',
              borderColor: 'var(--accent)',
              color: 'var(--accent-on-fill)',
            }}
          >
            <Download className="w-3.5 h-3.5" />
            Download PNG
          </button>
        </div>
      </div>
    </div>
  );
};
