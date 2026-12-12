import { cx } from '../ui/primitives';
import type { TrendSeries } from '../../data/types';

/* ------------------------------------------------------------------ */
/* Small-multiple trend charts for case lab values                      */
/* ------------------------------------------------------------------ */

export function TrendCharts({ series, labels, upTo, className = 'grid gap-3 sm:grid-cols-2' }: { series: TrendSeries[]; labels: string[]; upTo: number; className?: string }) {
  return (
    <div className={className}>
      {series.map((s) => (
        <MiniChart key={s.key} s={s} labels={labels} upTo={upTo} />
      ))}
    </div>
  );
}

function MiniChart({ s, labels, upTo }: { s: TrendSeries; labels: string[]; upTo: number }) {
  const W = 260;
  const H = 96;
  const pad = { l: 34, r: 8, t: 10, b: 20 };
  const vals = s.values.map((v, i) => (i <= upTo ? v : null));
  const known = s.values.filter((v): v is number => v != null);
  const lo = Math.min(...known, s.band?.[0] ?? Infinity);
  const hi = Math.max(...known, s.band?.[1] ?? -Infinity);
  const span = hi - lo || 1;
  const yMin = lo - span * 0.12;
  const yMax = hi + span * 0.12;
  const n = Math.max(s.values.length - 1, 1);
  const x = (i: number) => pad.l + (i / n) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
  const pts = vals.map((v, i) => (v == null ? null : { x: x(i), y: y(v), v, i })).filter((p): p is { x: number; y: number; v: number; i: number } => !!p);
  const path = pts.map((p, k) => `${k ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  const fmt = (v: number) => (Math.abs(v) >= 100 ? Math.round(v).toString() : Math.abs(v) >= 10 ? v.toFixed(1).replace(/\.0$/, '') : v.toFixed(2).replace(/0$/, '').replace(/\.0$/, ''));
  const outOfBand = last && s.band ? last.v < s.band[0] || last.v > s.band[1] : false;
  let ticks = s.band ? [Math.max(s.band[0], yMin), Math.min(s.band[1], yMax)] : [lo, hi];
  // A narrow band on a wide axis puts its two labels on top of each other: keep the limit nearer the current value.
  if (y(ticks[0]) - y(ticks[1]) < 11) {
    const ref = last?.v ?? known[0] ?? ticks[1];
    ticks = [Math.abs(ref - ticks[0]) < Math.abs(ref - ticks[1]) ? ticks[0] : ticks[1]];
  }
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-baseline justify-between px-1">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{s.label}</span>
        <span className={cx('text-sm font-bold tabular-nums', outOfBand ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white')}>
          {last ? fmt(last.v) : '—'} <span className="text-[0.65rem] font-medium text-slate-500">{s.unit}</span>
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${s.label} trend: ${pts.map((p) => `${labels[p.i]} ${fmt(p.v)}`).join(', ')}`}>
        {s.band && (
          <rect x={pad.l} width={W - pad.l - pad.r} y={y(Math.min(s.band[1], yMax))} height={Math.max(0, y(Math.max(s.band[0], yMin)) - y(Math.min(s.band[1], yMax)))} className="fill-emerald-500/12" />
        )}
        {/* Label the reference band's limits when there is one (they mean something), else the data range. */}
        {ticks.map((t) => (
          <text key={t} x={pad.l - 4} y={y(t) + 3} textAnchor="end" className="fill-slate-400 text-[9px]">
            {fmt(t)}
          </text>
        ))}
        {labels.map((l, i) => (
          // The last label is right-aligned so that a long one ("Localisation") stays inside the chart.
          <text key={i} x={i === n && i > 0 ? W - 2 : x(i)} y={H - 5} textAnchor={i === n && i > 0 ? 'end' : 'middle'} className={cx('text-[9px]', i <= upTo ? 'fill-slate-500' : 'fill-slate-300 dark:fill-slate-700')}>
            {l}
          </text>
        ))}
        <path d={path} fill="none" strokeWidth={2} strokeLinejoin="round" className="stroke-brand-600 dark:stroke-brand-400" />
        {pts.map((p) => (
          <circle key={p.i} cx={p.x} cy={p.y} r={p.i === upTo ? 4 : 2.5} className={p.i === upTo ? 'fill-brand-600 stroke-white dark:fill-brand-400' : 'fill-brand-600 dark:fill-brand-400'} strokeWidth={1.5} />
        ))}
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Therapy onset / duration timeline (log time axis)                    */
/* ------------------------------------------------------------------ */

export interface TherapyBar {
  name: string;
  detail: string;
  /** hours */
  onset: number;
  peak: number;
  end: number;
  tone: 'brand' | 'amber' | 'violet' | 'rose' | 'sky';
}

const TICKS: { h: number; label: string }[] = [
  { h: 1, label: '1 h' },
  { h: 6, label: '6 h' },
  { h: 24, label: '1 d' },
  { h: 72, label: '3 d' },
  { h: 168, label: '1 wk' },
  { h: 672, label: '4 wk' },
  { h: 2016, label: '12 wk' },
];

const BAR_TONE: Record<TherapyBar['tone'], string> = {
  brand: 'bg-brand-500',
  amber: 'bg-amber-500',
  violet: 'bg-violet-500',
  rose: 'bg-rose-500',
  sky: 'bg-sky-500',
};

export function TherapyTimeline({ bars, caption }: { bars: TherapyBar[]; caption?: string }) {
  const min = Math.log10(0.5);
  const max = Math.log10(2400);
  const pos = (h: number) => ((Math.log10(Math.max(h, 0.5)) - min) / (max - min)) * 100;
  return (
    <figure className="card">
      {caption && <figcaption className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">{caption}</figcaption>}
      <div className="space-y-3">
        {bars.map((b) => (
          <div key={b.name} className="grid grid-cols-1 gap-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center sm:gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">{b.name}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{b.detail}</div>
            </div>
            <div className="relative h-6 rounded-full bg-slate-100 dark:bg-slate-800" aria-label={`${b.name}: onset ~${b.onset} h, peak ~${b.peak} h, lasts ~${b.end} h`} role="img">
              <div className={cx('absolute inset-y-1 rounded-full opacity-80', BAR_TONE[b.tone])} style={{ left: `${pos(b.onset)}%`, width: `${Math.max(1.5, pos(b.end) - pos(b.onset))}%` }} />
              <div className="absolute inset-y-0 w-1 rounded-full bg-slate-900 dark:bg-white" style={{ left: `calc(${pos(b.peak)}% - 2px)` }} title="peak effect" />
            </div>
          </div>
        ))}
        <div className="grid grid-cols-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-3">
          <div />
          <div className="relative h-5">
            {TICKS.map((t) => (
              <span key={t.h} className="absolute -translate-x-1/2 text-[0.65rem] text-slate-500" style={{ left: `${pos(t.h)}%` }}>
                {t.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Bar = period of effect; black tick = approximate peak. Log time scale; times are typical, not exact.</p>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Stacked score bar with thresholds                                    */
/* ------------------------------------------------------------------ */

const SEG_COLORS = ['bg-rose-500', 'bg-orange-500', 'bg-amber-500', 'bg-lime-500', 'bg-teal-500', 'bg-sky-500', 'bg-violet-500', 'bg-fuchsia-500'];

export function ScoreBar({ items, max, thresholds }: { items: { label: string; points: number }[]; max: number; thresholds: { at: number; label: string }[] }) {
  const total = items.reduce((s, i) => s + i.points, 0);
  return (
    <div>
      <div className="relative h-7 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="img" aria-label={`Score ${total} of ${max}`}>
        <div className="flex h-full">
          {items
            .filter((i) => i.points > 0)
            .map((i) => (
              <div
                key={i.label}
                className={cx('h-full transition-all duration-500 first:rounded-l-full', SEG_COLORS[items.indexOf(i) % SEG_COLORS.length])}
                style={{ width: `${(i.points / max) * 100}%` }}
                title={`${i.label}: ${i.points}`}
              />
            ))}
        </div>
        {thresholds.map((t) => (
          <div key={t.at} className="absolute inset-y-0 w-0.5 bg-slate-900 dark:bg-white" style={{ left: `${(t.at / max) * 100}%` }} />
        ))}
      </div>
      <div className="relative mt-1 h-4 text-[0.65rem] font-semibold text-slate-600 dark:text-slate-300">
        {thresholds.map((t) => (
          <span key={t.at} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${(t.at / max) * 100}%` }}>
            {t.label}
          </span>
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
        {items.map((i, k) => (
          <li key={i.label} className="flex items-center gap-1">
            <span className={cx('h-2.5 w-2.5 rounded-sm', SEG_COLORS[k % SEG_COLORS.length], i.points === 0 && 'opacity-25')} aria-hidden />
            {i.label} <span className="font-bold tabular-nums">{i.points}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Vertical threshold scale (e.g. potassium, glucose)                   */
/* ------------------------------------------------------------------ */

export interface ScaleBand {
  from: number;
  to: number;
  label: string;
  className: string;
}

export function VerticalScale({ min, max, bands, marker, markerLabel, ticks, height = 280, unit }: { min: number; max: number; bands: ScaleBand[]; marker?: number | null; markerLabel?: string; ticks: number[]; height?: number; unit: string }) {
  const pct = (v: number) => ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * 100;
  return (
    // Fixed column widths: the labels are absolutely positioned, so an auto-sized column would collapse to nothing.
    <div className="flex gap-3" style={{ height }} role="img" aria-label={`Scale ${min}–${max} ${unit}${marker != null ? `, value ${marker}` : ''}`}>
      <div className="relative w-8 shrink-0 text-right text-[0.7rem] text-slate-500 tabular-nums">
        {ticks.map((t) => (
          <span key={t} className="absolute right-0 translate-y-1/2" style={{ bottom: `${pct(t)}%` }}>
            {t}
          </span>
        ))}
      </div>
      <div className="relative w-14 shrink-0">
        <div className="absolute inset-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
          {bands.map((b) => (
            <div key={b.label} className={cx('absolute inset-x-0', b.className)} style={{ bottom: `${pct(b.from)}%`, height: `${pct(b.to) - pct(b.from)}%` }} />
          ))}
        </div>
        {marker != null && (
          <>
            <div className="absolute -inset-x-1 h-1 translate-y-1/2 rounded-full bg-slate-950 transition-all duration-300 dark:bg-white" style={{ bottom: `${pct(marker)}%` }} />
            {markerLabel && (
              <div className="absolute left-1/2 -translate-x-1/2 translate-y-1/2 rounded-md bg-slate-950 px-1.5 py-0.5 text-[0.7rem] font-bold whitespace-nowrap text-white tabular-nums transition-all duration-300 dark:bg-white dark:text-slate-950" style={{ bottom: `${pct(marker)}%` }}>
                {markerLabel}
              </div>
            )}
          </>
        )}
      </div>
      <div className="relative w-40 shrink-0">
        {bands.map((b) => (
          <div key={b.label} className="absolute inset-x-0 flex items-center text-xs leading-tight font-semibold text-slate-700 dark:text-slate-200" style={{ bottom: `${pct(b.from)}%`, height: `${pct(b.to) - pct(b.from)}%` }}>
            {b.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Smooth SVG path through points (Catmull–Rom → cubic Bézier)          */
/* ------------------------------------------------------------------ */

export function smoothPath(pts: [number, number][]): string {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}
