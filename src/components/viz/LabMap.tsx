import { useMemo, useRef, type PointerEvent } from 'react';

export interface Zone {
  label: string;
  /** CSS colour (rgba) used for the zone fill. */
  fill: string;
}

export interface LabMapProps {
  title: string;
  xLabel: string;
  yLabel: string;
  xDomain: [number, number];
  yDomain: [number, number];
  xLog?: boolean;
  yLog?: boolean;
  xTicks: number[];
  yTicks: number[];
  classify: (x: number, y: number) => string;
  zones: Record<string, Zone>;
  point: { x: number; y: number };
  onChange?: (x: number, y: number) => void;
  refLines?: { x?: number[]; y?: number[] };
  /** Optional manual label anchors (data coords) when the automatic centroid is poor. */
  labelAt?: Record<string, { x: number; y: number }>;
  cols?: number;
  rows?: number;
}

const W = 560;
const H = 380;
const PAD = { l: 54, r: 14, t: 14, b: 42 };
const PW = W - PAD.l - PAD.r;
const PH = H - PAD.t - PAD.b;

function scale(domain: [number, number], log: boolean | undefined) {
  const [a, b] = log ? [Math.log10(domain[0]), Math.log10(domain[1])] : domain;
  const to = (v: number) => {
    const t = log ? Math.log10(Math.max(v, domain[0] / 1e6)) : v;
    return (t - a) / (b - a);
  };
  const from = (f: number) => {
    const t = a + f * (b - a);
    return log ? 10 ** t : t;
  };
  return { to, from };
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function tickLabel(v: number): string {
  if (v >= 100) return String(Math.round(v));
  if (v >= 10) return String(Math.round(v * 10) / 10);
  if (v >= 1) return String(Math.round(v * 100) / 100);
  return String(Math.round(v * 1000) / 1000);
}

export function LabMap(p: LabMapProps) {
  const sx = useMemo(() => scale(p.xDomain, p.xLog), [p.xDomain, p.xLog]);
  const sy = useMemo(() => scale(p.yDomain, p.yLog), [p.yDomain, p.yLog]);
  const cols = p.cols ?? 56;
  const rows = p.rows ?? 40;
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const { cells, labels } = useMemo(() => {
    const cells: { x: number; y: number; w: number; h: number; zone: string }[] = [];
    const acc: Record<string, { sx: number; sy: number; n: number }> = {};
    const cw = PW / cols;
    const ch = PH / rows;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const fx = (i + 0.5) / cols;
        const fy = (j + 0.5) / rows;
        const zone = p.classify(sx.from(fx), sy.from(1 - fy));
        cells.push({ x: PAD.l + i * cw, y: PAD.t + j * ch, w: cw + 0.5, h: ch + 0.5, zone });
        const a = (acc[zone] ??= { sx: 0, sy: 0, n: 0 });
        a.sx += PAD.l + (i + 0.5) * cw;
        a.sy += PAD.t + (j + 0.5) * ch;
        a.n += 1;
      }
    }
    const labels = Object.entries(acc).map(([zone, a]) => {
      const manual = p.labelAt?.[zone];
      if (manual) return { zone, x: PAD.l + clamp01(sx.to(manual.x)) * PW, y: PAD.t + (1 - clamp01(sy.to(manual.y))) * PH, n: a.n };
      return { zone, x: a.sx / a.n, y: a.sy / a.n, n: a.n };
    });
    return { cells, labels };
  }, [p.classify, p.labelAt, sx, sy, cols, rows]);

  // Memoised so dragging the point does not re-render ~2000 cells.
  const cellLayer = useMemo(
    () => (
      <g>
        {cells.map((c, i) => (
          <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} fill={p.zones[c.zone]?.fill ?? 'transparent'} />
        ))}
      </g>
    ),
    [cells, p.zones],
  );

  const px = PAD.l + clamp01(sx.to(p.point.x)) * PW;
  const py = PAD.t + (1 - clamp01(sy.to(p.point.y))) * PH;
  const currentZone = p.classify(p.point.x, p.point.y);

  const update = (e: PointerEvent<SVGSVGElement>) => {
    if (!p.onChange || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = clamp01((((e.clientX - rect.left) / rect.width) * W - PAD.l) / PW);
    const y = clamp01((((e.clientY - rect.top) / rect.height) * H - PAD.t) / PH);
    const round = (v: number) => (v >= 100 ? Math.round(v) : v >= 10 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100);
    p.onChange(round(sx.from(x)), round(sy.from(1 - y)));
  };

  return (
    <figure className="w-full">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-none select-none rounded-xl bg-white dark:bg-slate-950"
        role="img"
        aria-label={`${p.title}. Current point: ${p.xLabel} ${tickLabel(p.point.x)}, ${p.yLabel} ${tickLabel(p.point.y)} — ${p.zones[currentZone]?.label ?? currentZone}.`}
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as Element).setPointerCapture?.(e.pointerId);
          update(e);
        }}
        onPointerMove={(e) => dragging.current && update(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        style={{ cursor: p.onChange ? 'crosshair' : 'default' }}
      >
        {cellLayer}
        {/* reference lines */}
        {p.refLines?.x?.map((v) => {
          const x = PAD.l + clamp01(sx.to(v)) * PW;
          return <line key={`rx${v}`} x1={x} x2={x} y1={PAD.t} y2={PAD.t + PH} stroke="currentColor" strokeDasharray="4 4" className="text-slate-500/60" />;
        })}
        {p.refLines?.y?.map((v) => {
          const y = PAD.t + (1 - clamp01(sy.to(v))) * PH;
          return <line key={`ry${v}`} x1={PAD.l} x2={PAD.l + PW} y1={y} y2={y} stroke="currentColor" strokeDasharray="4 4" className="text-slate-500/60" />;
        })}
        {/* axes */}
        <rect x={PAD.l} y={PAD.t} width={PW} height={PH} fill="none" stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
        {p.xTicks.map((t) => {
          const x = PAD.l + clamp01(sx.to(t)) * PW;
          return (
            <g key={`xt${t}`}>
              <line x1={x} x2={x} y1={PAD.t + PH} y2={PAD.t + PH + 5} stroke="currentColor" className="text-slate-400" />
              <text x={x} y={PAD.t + PH + 17} textAnchor="middle" className="fill-slate-500 text-[11px] dark:fill-slate-400">
                {tickLabel(t)}
              </text>
            </g>
          );
        })}
        {p.yTicks.map((t) => {
          const y = PAD.t + (1 - clamp01(sy.to(t))) * PH;
          return (
            <g key={`yt${t}`}>
              <line x1={PAD.l - 5} x2={PAD.l} y1={y} y2={y} stroke="currentColor" className="text-slate-400" />
              <text x={PAD.l - 8} y={y + 4} textAnchor="end" className="fill-slate-500 text-[11px] dark:fill-slate-400">
                {tickLabel(t)}
              </text>
            </g>
          );
        })}
        <text x={PAD.l + PW / 2} y={H - 6} textAnchor="middle" className="fill-slate-600 text-[12px] font-semibold dark:fill-slate-300">
          {p.xLabel}
        </text>
        <text x={14} y={PAD.t + PH / 2} textAnchor="middle" transform={`rotate(-90 14 ${PAD.t + PH / 2})`} className="fill-slate-600 text-[12px] font-semibold dark:fill-slate-300">
          {p.yLabel}
        </text>
        {/* zone labels */}
        {labels
          .filter((l) => l.n > 12)
          .map((l) => (
            <text key={l.zone} x={l.x} y={l.y} textAnchor="middle" className="pointer-events-none fill-slate-800 text-[11px] font-bold dark:fill-slate-100" style={{ paintOrder: 'stroke', stroke: 'rgba(255,255,255,0.75)', strokeWidth: 3 }}>
              {p.zones[l.zone]?.label}
            </text>
          ))}
        {/* point */}
        <line x1={px} x2={px} y1={PAD.t} y2={PAD.t + PH} stroke="currentColor" className="text-slate-900/30 dark:text-white/30" />
        <line x1={PAD.l} x2={PAD.l + PW} y1={py} y2={py} stroke="currentColor" className="text-slate-900/30 dark:text-white/30" />
        <circle cx={px} cy={py} r={13} className="fill-brand-500/20 motion-safe:animate-pulse" />
        <circle cx={px} cy={py} r={6.5} className="fill-brand-600 stroke-white" strokeWidth={2} />
      </svg>
      {p.onChange && <figcaption className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">Tap or drag on the map, or type values.</figcaption>}
    </figure>
  );
}
