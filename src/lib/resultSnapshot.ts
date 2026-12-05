import { MONTHS, MOOD_NAMES } from './habitStore';
import type { MonthStats, ThemeMode, WellnessSummary } from '../types/habit';

interface Palette {
  bg: string;
  card: string;
  cardBorder: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  barEmpty: string;
  amber: string;
  emerald: string;
}

function getThemePalette(theme: ThemeMode): Palette {
  if (theme === 'white') {
    return {
      bg: '#f4f6f9',
      card: '#ffffff',
      cardBorder: 'rgba(15, 23, 42, 0.12)',
      text: '#0f172a',
      muted: '#64748b',
      accent: '#0f172a',
      accentSoft: 'rgba(15, 23, 42, 0.08)',
      barEmpty: '#e2e8f0',
      amber: '#d97706',
      emerald: '#059669',
    };
  }
  if (theme === 'black') {
    return {
      bg: '#000000',
      card: '#09090b',
      cardBorder: 'rgba(255, 255, 255, 0.14)',
      text: '#fafafa',
      muted: '#a1a1aa',
      accent: '#ffffff',
      accentSoft: 'rgba(255, 255, 255, 0.1)',
      barEmpty: '#27272a',
      amber: '#fbbf24',
      emerald: '#34d399',
    };
  }
  return {
    bg: '#06090d',
    card: '#0a1016',
    cardBorder: 'rgba(148, 175, 196, 0.18)',
    text: '#f1f5f9',
    muted: '#8b9dae',
    accent: '#2498ff',
    accentSoft: 'rgba(36, 152, 255, 0.14)',
    barEmpty: '#1e293b',
    amber: '#fbbf24',
    emerald: '#34d399',
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderResultSnapshotDataUrl(
  stats: MonthStats,
  wellness: WellnessSummary,
  year: number,
  month: number,
  theme: ThemeMode
): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // continue with available fonts
    }
  }

  const pal = getThemePalette(theme);
  const habitsCount = stats.habits.length;
  const rowsCount = Math.max(1, habitsCount);
  const W = 1200;
  const habitRowH = 42;
  const habitsBoxH = 56 + rowsCount * habitRowH;
  const H = Math.max(760, 445 + habitsBoxH + 54);
  const scale = 2;

  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(scale, scale);

  // Canvas backdrop
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, W, H);

  if (theme === 'blue') {
    const grad = ctx.createRadialGradient(W * 0.5, -80, 10, W * 0.5, -80, 720);
    grad.addColorStop(0, 'rgba(36, 152, 255, 0.16)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  const padX = 48;
  let y = 46;

  // Header
  ctx.fillStyle = pal.muted;
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`MONTHLY SNAPSHOT · ${MONTHS[month].toUpperCase()} ${year}`, padX, y);

  ctx.fillStyle = pal.text;
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Habit Tracker.', padX, y + 38);

  // Signature right
  ctx.textAlign = 'right';
  ctx.fillStyle = pal.text;
  ctx.font = '400 22px "Rubik Mono One", sans-serif';
  ctx.fillText('@TG: THORYXX', W - padX, y + 32);
  ctx.textAlign = 'left';

  y += 64;

  // 4 KPI Cards
  const gap = 16;
  const cardW = (W - padX * 2 - gap * 3) / 4;
  const cardH = 114;

  const moodLabel =
    wellness.avgMood !== null
      ? MOOD_NAMES[Math.max(1, Math.min(5, Math.round(wellness.avgMood)))]
      : 'No logs';

  const kpis = [
    {
      label: 'COMPLETION',
      value: `${stats.pct}%`,
      sub: `${stats.elapsedDays}d elapsed`,
      bar: stats.pct,
    },
    {
      label: 'CHECKS DONE',
      value: `${stats.done}`,
      sub: `of ${stats.elapsedTotal} possible (${stats.fullMonthTotal} mo)`,
      bar: stats.elapsedTotal > 0 ? Math.min(100, (stats.done / stats.elapsedTotal) * 100) : 0,
    },
    {
      label: 'AVG SLEEP',
      value: wellness.avgSleep !== null ? `${wellness.avgSleep}h` : '—',
      sub: wellness.sleepDays > 0 ? `${wellness.sleepDays} nights logged` : 'No sleep logs',
      bar: wellness.avgSleep !== null ? Math.min(100, (wellness.avgSleep / 9) * 100) : 0,
    },
    {
      label: 'AVG MOOD',
      value: wellness.avgMood !== null ? `${wellness.avgMood}/5` : '—',
      sub: wellness.moodDays > 0 ? `${moodLabel} · ${wellness.moodDays}d` : 'No mood logs',
      bar: wellness.avgMood !== null ? (wellness.avgMood / 5) * 100 : 0,
    },
  ];

  kpis.forEach((k, idx) => {
    const cx = padX + idx * (cardW + gap);
    drawRoundedRect(ctx, cx, y, cardW, cardH, 12);
    ctx.fillStyle = pal.card;
    ctx.fill();
    ctx.strokeStyle = pal.cardBorder;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = pal.muted;
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(k.label, cx + 18, y + 26);

    ctx.fillStyle = pal.text;
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillText(k.value, cx + 18, y + 65);

    ctx.fillStyle = pal.muted;
    ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(k.sub, cx + 18, y + 86);

    // Mini bar
    drawRoundedRect(ctx, cx + 18, y + 97, cardW - 36, 5, 3);
    ctx.fillStyle = pal.barEmpty;
    ctx.fill();
    if (k.bar > 0) {
      drawRoundedRect(ctx, cx + 18, y + 97, ((cardW - 36) * k.bar) / 100, 5, 3);
      ctx.fillStyle = pal.accent;
      ctx.fill();
    }
  });

  y += cardH + 16;

  // Insight + Streak Banner
  const insightH = 54;
  drawRoundedRect(ctx, padX, y, W - padX * 2, insightH, 12);
  ctx.fillStyle = pal.card;
  ctx.fill();
  ctx.strokeStyle = pal.cardBorder;
  ctx.stroke();

  ctx.fillStyle = pal.accent;
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SLEEP & CONSISTENCY:', padX + 18, y + 32);

  ctx.fillStyle = pal.text;
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(wellness.sleepInsight, padX + 188, y + 32);

  ctx.textAlign = 'right';
  ctx.fillStyle = pal.amber;
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText(
    `Best streak: ${wellness.bestStreak}d   ·   Perfect days: ${wellness.perfectDays}`,
    W - padX - 18,
    y + 32
  );
  ctx.textAlign = 'left';

  y += insightH + 16;

  // Daily Rhythm Chart Box
  const chartH = 122;
  drawRoundedRect(ctx, padX, y, W - padX * 2, chartH, 12);
  ctx.fillStyle = pal.card;
  ctx.fill();
  ctx.strokeStyle = pal.cardBorder;
  ctx.stroke();

  ctx.fillStyle = pal.muted;
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DAILY RHYTHM', padX + 18, y + 24);

  const plotX = padX + 18;
  const plotW = W - padX * 2 - 36;
  const plotBottom = y + chartH - 22;
  const plotMaxH = 58;
  const barSlotW = plotW / stats.days;
  const barW = Math.min(20, barSlotW * 0.62);

  stats.daily.forEach((pct, i) => {
    const bx = plotX + i * barSlotW + (barSlotW - barW) / 2;
    const bh = pct > 0 ? Math.max(4, (pct / 100) * plotMaxH) : 3;
    drawRoundedRect(ctx, bx, plotBottom - bh, barW, bh, 2);
    ctx.fillStyle = pct > 0 ? pal.accent : pal.barEmpty;
    ctx.fill();

    ctx.fillStyle = pal.muted;
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), bx + barW / 2, y + chartH - 7);
  });
  ctx.textAlign = 'left';

  y += chartH + 16;

  // Habits Breakdown Box
  drawRoundedRect(ctx, padX, y, W - padX * 2, habitsBoxH, 12);
  ctx.fillStyle = pal.card;
  ctx.fill();
  ctx.strokeStyle = pal.cardBorder;
  ctx.stroke();

  ctx.fillStyle = pal.muted;
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('HABITS BREAKDOWN', padX + 18, y + 26);

  ctx.textAlign = 'right';
  ctx.fillText('STREAK   ·   MONTH', W - padX - 18, y + 26);
  ctx.textAlign = 'left';

  let rowY = y + 48;
  if (stats.habits.length === 0) {
    ctx.fillStyle = pal.muted;
    ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('No habits tracked yet.', padX + 18, rowY + 14);
  } else {
    stats.habits.forEach((h, idx) => {
      const hs = stats.habitStats[h.id] || { monthScore: 0, streak: 0 };
      if (idx > 0) {
        ctx.strokeStyle = pal.cardBorder;
        ctx.beginPath();
        ctx.moveTo(padX + 18, rowY - 12);
        ctx.lineTo(W - padX - 18, rowY - 12);
        ctx.stroke();
      }

      ctx.fillStyle = pal.text;
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${h.emoji}  ${h.name}`, padX + 18, rowY + 14);

      const denom = stats.elapsedDays > 0 ? stats.elapsedDays : stats.days;
      const pct = denom > 0 ? Math.min(100, Math.round((hs.monthScore / denom) * 100)) : 0;

      // Mini progress bar per habit
      const barX = W - padX - 360;
      const barTrackW = 160;
      drawRoundedRect(ctx, barX, rowY + 6, barTrackW, 6, 3);
      ctx.fillStyle = pal.barEmpty;
      ctx.fill();
      if (pct > 0) {
        drawRoundedRect(ctx, barX, rowY + 6, (barTrackW * pct) / 100, 6, 3);
        ctx.fillStyle = pal.accent;
        ctx.fill();
      }

      const scoreStr = Number.isInteger(hs.monthScore)
        ? String(hs.monthScore)
        : hs.monthScore.toFixed(1);

      ctx.textAlign = 'right';
      ctx.fillStyle = hs.streak >= 2 ? pal.amber : pal.muted;
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(hs.streak >= 2 ? `🔥 ${hs.streak}d` : '—', W - padX - 115, rowY + 13);

      ctx.fillStyle = pal.text;
      ctx.fillText(`${scoreStr} / ${denom}`, W - padX - 18, rowY + 13);
      ctx.textAlign = 'left';

      rowY += habitRowH;
    });
  }

  // Footer signature
  ctx.fillStyle = pal.muted;
  ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Discipline / Better You', padX, H - 20);
  ctx.textAlign = 'right';
  ctx.fillText(new Date().toLocaleDateString('en-US', { dateStyle: 'medium' }), W - padX, H - 20);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}
