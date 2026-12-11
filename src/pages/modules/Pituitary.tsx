import { useState } from 'react';
import { ModuleShell, Section } from '../../components/module/ModuleShell';
import { CompareTable, FlowArrow, FlowNode, FlowRow, KeyNumbers, Steps } from '../../components/module/content';
import { Callout, Card, Cite, cx, fmt, NumberField, ResultBox, Segmented, Stat, Toggle, type Tone } from '../../components/ui/primitives';
import { FreeWaterTool, FurstTool, SodiumPlannerTool } from '../../components/tools/SodiumTools';
import { DecisionTree } from '../../components/viz/DecisionTree';
import { HYPONATREMIA_TREE, POLYURIA_TREE } from '../../data/trees';
import { salineWaterRetained, trackCorrection, waterBalance, type CorrectionStatus, type NaPoint } from '../../lib/clinical/sodium';

/* ------------------------------------------------------------------ */
/* Why water accumulates: solute sets the ceiling on urine volume        */
/* ------------------------------------------------------------------ */

interface WbPreset {
  id: string;
  label: string;
  solute: number;
  urineOsm: number;
  adh: boolean;
  intake: number;
  note: string;
}

const WB_PRESETS: WbPreset[] = [
  { id: 'healthy', label: 'Healthy', solute: 900, urineOsm: 500, adh: false, intake: 3, note: 'A normal diet yields about 900 mOsm of solute a day. With ADH switched off the kidney dilutes to ~50 mOsm/kg, so it could pass 18 L — far more than anyone drinks.' },
  { id: 'tea', label: 'Tea and toast / beer', solute: 250, urineOsm: 500, adh: false, intake: 6, note: 'Little protein and salt means little solute: even maximally dilute urine caps output at ~5 L. Drink more and water stays behind — with no ADH at all.' },
  { id: 'polydipsia', label: 'Primary polydipsia', solute: 900, urineOsm: 500, adh: false, intake: 20, note: 'On a normal diet, hyponatraemia needs huge intake (above ~18 L here) or a second hit: low solute intake or an ADH stimulus such as nausea or drugs.' },
  { id: 'siad', label: 'SIAD', solute: 900, urineOsm: 500, adh: true, intake: 2.5, note: 'ADH fixes urine osmolality at 500: the same solute now carries only 1.8 L of water out. Ordinary drinking becomes a daily surplus.' },
  { id: 'restrict', label: 'SIAD + restriction', solute: 900, urineOsm: 500, adh: true, intake: 1, note: 'Drink less than the fixed urine output and the balance turns negative. Now push urine osmolality to 900: output falls to 1 L and restriction stops working.' },
  { id: 'urea', label: 'SIAD + urea 30 g', solute: 1400, urineOsm: 500, adh: true, intake: 2.5, note: '30 g of urea adds ~500 mOsm. At a fixed 500 mOsm/kg that is one extra litre of urine a day — without restricting fluid.' },
];

/** Display a modelled sodium, flagging values the simple model cannot be trusted for. */
const clampNa = (v: number, digits: number) => (v > 160 ? '> 160' : v < 100 ? '< 100' : fmt(v, digits));

function WaterBalanceLab() {
  const [id, setId] = useState('siad');
  const start = WB_PRESETS.find((p) => p.id === id)!;
  const [solute, setSolute] = useState(start.solute);
  const [uosm, setUosm] = useState(start.urineOsm);
  const [adh, setAdh] = useState(start.adh);
  const [intake, setIntake] = useState(start.intake);
  const pick = (p: WbPreset) => {
    setId(p.id);
    setSolute(p.solute);
    setUosm(p.urineOsm);
    setAdh(p.adh);
    setIntake(p.intake);
  };
  const tbw = 30;
  const na0 = 138;
  const b = waterBalance({ solute, urineOsm: adh ? uosm : 50, adhFixed: adh, intakeL: intake, insensibleL: 0, serumNa: na0, tbw });
  const week = (na0 * tbw) / Math.max(1, tbw + 7 * b.netL);
  const SCALE = 20;
  const pct = (v: number) => `${Math.min(100, Math.max(0, (v / SCALE) * 100))}%`;
  const preset = WB_PRESETS.find((p) => p.id === id);
  return (
    <div className="card">
      <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Scenario">
        {WB_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === id}
            onClick={() => pick(p)}
            className={cx('rounded-full border px-3 py-1 text-xs font-semibold transition-colors', p.id === id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:text-slate-200')}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="space-y-3">
          <div>
            <label htmlFor="wb-solute" className="label">
              Solute intake: {solute} mOsm/day
            </label>
            <input id="wb-solute" type="range" min={150} max={1500} step={50} value={solute} onChange={(e) => setSolute(Number(e.target.value))} className="w-full accent-brand-600" />
          </div>
          <Toggle label="ADH active (urine osmolality fixed)" checked={adh} onChange={setAdh} />
          {adh ? (
            <div>
              <label htmlFor="wb-uosm" className="label">
                Urine osmolality: {uosm} mOsm/kg
              </label>
              <input id="wb-uosm" type="range" min={150} max={1000} step={10} value={uosm} onChange={(e) => setUosm(Number(e.target.value))} className="w-full accent-brand-600" />
            </div>
          ) : (
            <p className="text-xs text-slate-500">No ADH: the kidney can dilute urine to about 50 mOsm/kg.</p>
          )}
          <div>
            <label htmlFor="wb-intake" className="label">
              Net water intake: {intake.toFixed(1)} L/day
            </label>
            <input id="wb-intake" type="range" min={0.5} max={20} step={0.5} value={intake} onChange={(e) => setIntake(Number(e.target.value))} className="w-full accent-brand-600" />
            <p className="mt-1 text-xs text-slate-500">Drinks and food water minus skin and breath losses.</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="space-y-2" role="img" aria-label={`Intake ${intake.toFixed(1)} L, urine ${b.urineL.toFixed(1)} L, maximum urine ${b.capacityL.toFixed(1)} L per day`}>
            {[
              { label: 'Water in', value: intake, cls: 'bg-sky-500' },
              { label: 'Urine out', value: b.urineL, cls: 'bg-emerald-500' },
            ].map((r) => (
              <div key={r.label} className="flex items-center gap-2">
                <span className="w-20 shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-300">{r.label}</span>
                <div className="relative h-6 flex-1 rounded-md bg-slate-100 dark:bg-slate-800">
                  <div className={cx('absolute inset-y-0 left-0 rounded-md transition-all', r.cls)} style={{ width: pct(r.value) }} />
                  <div className="absolute inset-y-[-4px] w-0.5 bg-slate-900 dark:bg-white" style={{ left: pct(b.capacityL) }} title="Maximum urine" />
                </div>
                <span className="w-14 shrink-0 text-right text-xs tabular-nums text-slate-600 dark:text-slate-300">{r.value.toFixed(1)} L</span>
              </div>
            ))}
            <div className="flex justify-between pl-[5.5rem] pr-16 text-[0.65rem] text-slate-500 tabular-nums">
              <span>0</span>
              <span>5</span>
              <span>10</span>
              <span>15</span>
              <span>20 L</span>
            </div>
            <p className="text-xs text-slate-500">Black line: most urine this solute load can carry ({b.capacityL >= SCALE ? `≥ ${SCALE}` : b.capacityL.toFixed(1)} L/day).</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Water kept" value={`${b.netL >= 0 ? '+' : '−'}${Math.abs(b.netL).toFixed(1)}`} unit="L/day" tone={b.netL > 0.05 ? 'danger' : b.netL < -0.05 ? 'ok' : 'neutral'} />
            <Stat label="Na after 1 day" value={clampNa(b.naAfter, 1)} unit="mmol/L" tone={b.naAfter < na0 - 0.5 ? 'warn' : 'neutral'} />
            <Stat label="After 1 week" value={clampNa(week, 0)} unit="mmol/L" tone={week < 130 ? 'danger' : week < na0 - 1 ? 'warn' : 'neutral'} />
          </div>
          {preset && preset.solute === solute && preset.intake === intake && preset.adh === adh && (!adh || preset.urineOsm === uosm) && <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{preset.note}</p>}
          <p className="text-xs text-slate-500">
            Urine volume = solute ÷ urine osmolality. 60-kg adult (body water 30 L), starting Na 138, body solute unchanged. <Cite ids={['berl2008']} />
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Correction tracker                                                   */
/* ------------------------------------------------------------------ */

interface TrackPreset {
  id: string;
  label: string;
  base: number;
  high: boolean;
  pts: NaPoint[];
}

const TRACK_PRESETS: TrackPreset[] = [
  { id: 'ontrack', label: 'Severe symptoms, on track', base: 112, high: false, pts: [{ h: 1, na: 116 }, { h: 6, na: 117 }, { h: 12, na: 118 }, { h: 24, na: 119 }] },
  { id: 'aquaresis', label: 'Thiazide stopped: aquaresis', base: 110, high: false, pts: [{ h: 4, na: 113 }, { h: 8, na: 115 }, { h: 12, na: 118 }, { h: 16, na: 121 }] },
  { id: 'high', label: 'High risk, creeping up', base: 106, high: true, pts: [{ h: 6, na: 109 }, { h: 12, na: 112 }] },
  { id: 'slow', label: 'Too timid', base: 114, high: false, pts: [{ h: 8, na: 115 }, { h: 24, na: 116 }] },
];

const STATUS_TEXT: Record<CorrectionStatus, { tone: Tone; title: string; body: string }> = {
  ok: { tone: 'ok', title: 'Within the plan', body: 'Keep checking Na every 2–4 h while it is rising, and watch urine output: a sudden dilute diuresis is the warning sign.' },
  watch: { tone: 'warn', title: 'Close to the ceiling', body: 'Stop anything that raises Na (hypertonic saline, isotonic fluid in a volume-depleted patient). Measure urine output and osmolality; if urine is turning dilute, consider desmopressin to hold Na where it is.' },
  over: { tone: 'danger', title: 'Ceiling exceeded — re-lower', body: 'Stop sodium-raising treatment. Give 10 mL/kg of 5% dextrose over 1 h and consider desmopressin 2 µg IV (no more often than every 8 h); recheck Na hourly until back under the ceiling.' },
  slow: { tone: 'info', title: 'Below the 4 mmol/L goal', body: 'If symptoms persist, give more hypertonic saline. Observational data link slow correction of severe hyponatraemia with higher mortality — the ceilings are limits, not targets to avoid approaching.' },
  falling: { tone: 'warn', title: 'Sodium is falling', body: 'Stop hypotonic fluids, check what is running, and reconsider the cause: persistent ADH (pain, nausea, drugs) or the wrong fluid.' },
};

function CorrectionTracker() {
  const [base, setBase] = useState<number | null>(TRACK_PRESETS[1].base);
  const [high, setHigh] = useState(TRACK_PRESETS[1].high);
  const [rows, setRows] = useState<{ h: number | null; na: number | null }[]>(TRACK_PRESETS[1].pts);
  const [preset, setPreset] = useState('aquaresis');
  const pick = (p: TrackPreset) => {
    setPreset(p.id);
    setBase(p.base);
    setHigh(p.high);
    setRows(p.pts);
  };
  const pts: NaPoint[] = rows.filter((r): r is NaPoint => r.h != null && r.na != null && r.h > 0 && r.h <= 48).sort((a, b) => a.h - b.h);
  const b0 = base ?? 110;
  const t = trackCorrection(b0, pts, high);
  const day = high ? 8 : 10;
  const two = high ? 16 : 18;
  const W = 560;
  const H = 280;
  const pad = { l: 46, r: 14, t: 14, b: 34 };
  const lo = b0 - 4;
  const hi = b0 + 22;
  const x = (h: number) => pad.l + (h / 48) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const series = [{ h: 0, na: b0 }, ...pts];
  const last = series[series.length - 1];
  const s = STATUS_TEXT[t.status];
  return (
    <div className="card">
      <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Example">
        {TRACK_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === preset}
            onClick={() => pick(p)}
            className={cx('rounded-full border px-3 py-1 text-xs font-semibold transition-colors', p.id === preset ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:text-slate-200')}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-white dark:bg-slate-950" role="img" aria-label={`Sodium rose ${t.rise} mmol/L by hour ${last.h}; ceiling ${t.ceiling}`}>
            <rect x={x(0)} y={y(b0 + (high ? 6 : 8))} width={x(24) - x(0)} height={y(b0 + 4) - y(b0 + (high ? 6 : 8))} className="fill-emerald-500/15" />
            <text x={x(12)} y={y(b0 + (high ? 6 : 8)) - 4} textAnchor="middle" className="fill-emerald-700 text-[10px] font-semibold dark:fill-emerald-300">
              24-h goal +4–{high ? 6 : 8}
            </text>
            <path d={`M${x(0)},${y(b0 + day)} H${x(24)} V${y(b0 + two)} H${x(48)}`} fill="none" strokeWidth={2.5} className="stroke-rose-600" />
            <text x={x(1)} y={y(b0 + day) - 5} className="fill-rose-700 text-[10px] font-semibold dark:fill-rose-300">
              ceiling +{day}
            </text>
            <text x={x(25)} y={y(b0 + two) - 5} className="fill-rose-700 text-[10px] font-semibold dark:fill-rose-300">
              +{two} by 48 h{high ? ' (8 in any 24 h)' : ''}
            </text>
            <line x1={x(0)} x2={x(48)} y1={y(b0)} y2={y(b0)} strokeDasharray="3 4" className="stroke-slate-400" />
            {t.projected24 != null && <line x1={x(last.h)} y1={y(last.na)} x2={x(24)} y2={y(b0 + t.projected24)} strokeDasharray="6 5" strokeWidth={2} className="stroke-slate-400" />}
            <path d={series.map((p, i) => `${i ? 'L' : 'M'}${x(p.h).toFixed(1)},${y(p.na).toFixed(1)}`).join(' ')} fill="none" strokeWidth={3} className="stroke-brand-600 dark:stroke-brand-400" />
            {series.map((p, i) => (
              <circle key={i} cx={x(p.h)} cy={y(p.na)} r={5} strokeWidth={2} className={cx('stroke-white', p.na - b0 > (p.h <= 24 ? day : two) ? 'fill-rose-600' : 'fill-slate-900 dark:fill-white')} />
            ))}
            {[0, 6, 12, 18, 24, 30, 36, 42, 48].map((h) => (
              <text key={h} x={x(h)} y={H - pad.b + 16} textAnchor="middle" className="fill-slate-500 text-[11px]">
                {h}
              </text>
            ))}
            {[0, 4, 8, 12, 16, 20].map((d) => (
              <text key={d} x={pad.l - 6} y={y(b0 + d) + 4} textAnchor="end" className="fill-slate-500 text-[11px]">
                {b0 + d}
              </text>
            ))}
            <text x={(pad.l + W - pad.r) / 2} y={H - 3} textAnchor="middle" className="fill-slate-600 text-[12px] font-semibold dark:fill-slate-300">
              Hours from first sodium
            </text>
          </svg>
          {t.projected24 != null && <p className="mt-1 text-xs text-slate-500">Dashed line: where Na lands at 24 h if the average rate so far continues (+{fmt(t.projected24, 1)}).</p>}
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Starting Na" value={base} onChange={setBase} unit="mmol/L" />
            <div className="flex items-end">
              <Toggle label="High ODS risk" checked={high} onChange={setHigh} />
            </div>
          </div>
          <div className="space-y-2">
            {rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                <NumberField label={i === 0 ? 'Hour' : <span className="sr-only">Hour</span>} value={r.h} onChange={(v) => setRows((rs) => rs.map((x2, j) => (j === i ? { ...x2, h: v } : x2)))} min={1} max={48} />
                <NumberField label={i === 0 ? 'Na' : <span className="sr-only">Na</span>} value={r.na} onChange={(v) => setRows((rs) => rs.map((x2, j) => (j === i ? { ...x2, na: v } : x2)))} unit="mmol/L" />
                <button type="button" className="btn-ghost !px-2 !py-2 text-xs" aria-label={`Remove measurement ${i + 1}`} onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}>
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() => setRows((rs) => [...rs, { h: Math.min(48, (pts.length ? pts[pts.length - 1].h : 0) + 4), na: pts.length ? pts[pts.length - 1].na : b0 }])}
              disabled={rows.length >= 10}
            >
              + Add measurement
            </button>
          </div>
          <ResultBox tone={s.tone} title={`${s.title}: +${fmt(t.rise, 0)} mmol/L at ${last.h} h (ceiling +${t.ceiling})`}>
            <p>{s.body}</p>
          </ResultBox>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Ceilings: 10 mmol/L in the first 24 h and 18 in 48 h; 8 in any 24 h with high osmotic-demyelination risk. <Cite ids={['spasovski2014', 'verbalis2013']} />
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 0.9% saline in SIAD                                                  */
/* ------------------------------------------------------------------ */

function SalineInSiad() {
  const [uosm, setUosm] = useState(600);
  const r = salineWaterRetained(uosm);
  const excreted = 308 / uosm;
  const na = 125;
  const tbw = 30;
  const naAfter = (na * tbw) / (tbw + r);
  return (
    <Card title="Why 1 L of 0.9% saline can lower sodium in SIAD">
      <label htmlFor="ns-uosm" className="label">
        Urine osmolality: {uosm} mOsm/kg
      </label>
      <input id="ns-uosm" type="range" min={150} max={1000} step={10} value={uosm} onChange={(e) => setUosm(Number(e.target.value))} className="w-full accent-brand-600" />
      <div className="mt-3 flex h-8 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800" role="img" aria-label={`${Math.min(1, excreted).toFixed(2)} L leaves with the salt; ${Math.max(0, r).toFixed(2)} L stays`}>
        <div className="flex items-center justify-center bg-emerald-500 text-[0.7rem] font-semibold text-white transition-all" style={{ width: `${Math.min(100, excreted * 100)}%` }}>
          {excreted >= 0.25 && 'leaves with the salt'}
        </div>
        {r > 0 && (
          <div className="flex items-center justify-center bg-rose-500 text-[0.7rem] font-semibold text-white transition-all" style={{ width: `${r * 100}%` }}>
            {r >= 0.2 && 'stays as free water'}
          </div>
        )}
      </div>
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
        {r > 0 ? (
          <>
            The 308 mOsm in the bag leave in {fmt(excreted, 2)} L of urine; <strong>{fmt(r, 2)} L of free water stays</strong>. In a 60-kg adult with Na 125, sodium falls to about {fmt(naAfter, 1)}.
          </>
        ) : (
          <>
            Urine is less concentrated than the saline: excreting its salt costs {fmt(excreted, 2)} L of water, so sodium rises (to about {fmt(naAfter, 1)}).
          </>
        )}
      </p>
      <p className="mt-2 text-xs text-slate-500">Assumes all the salt is excreted, as in euvolaemic SIAD. In hypovolaemia the kidney keeps the sodium (urine Na low) and refilling the circulation switches ADH off — why saline corrects one and can worsen the other.</p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Copeptin explorer                                                    */
/* ------------------------------------------------------------------ */

type CopTest = 'baseline' | 'saline' | 'arginine';

const COPEPTIN: Record<CopTest, { max: number; start: number; zones: { to: number; label: string; tone: Tone }[]; protocol: string; accuracy: string; refs: string[] }> = {
  baseline: {
    max: 40,
    start: 28,
    zones: [
      { to: 21.4, label: 'Not diagnostic — go to a stimulation test', tone: 'neutral' },
      { to: 40, label: 'AVP resistance (nephrogenic)', tone: 'warn' },
    ],
    protocol: 'Unstimulated sample, no prior thirsting.',
    accuracy: 'Above 21.4 pmol/L identified AVP resistance in the prospective multicentre study.',
    refs: ['timper2015'],
  },
  saline: {
    max: 15,
    start: 3.1,
    zones: [
      { to: 4.9, label: 'AVP deficiency (central)', tone: 'warn' },
      { to: 15, label: 'Primary polydipsia', tone: 'info' },
    ],
    protocol: '3% saline infusion under supervision, Na every 30 min; draw copeptin once Na reaches ≥ 150 mmol/L, then reverse with water.',
    accuracy: 'Cut-off 4.9 pmol/L: 96.5% accurate vs 76.6% for the water-deprivation test (NEJM 2018).',
    refs: ['fenske2018'],
  },
  arginine: {
    max: 12,
    start: 4.2,
    zones: [
      { to: 3.0, label: 'AVP deficiency (specificity 91%)', tone: 'warn' },
      { to: 5.2, label: 'Grey zone — repeat with hypertonic saline', tone: 'neutral' },
      { to: 12, label: 'Primary polydipsia (specificity 91%)', tone: 'info' },
    ],
    protocol: 'Arginine 0.5 g/kg IV over 30 min; copeptin at 60 min. Simpler and better tolerated than saline.',
    accuracy: 'Cut-off 3.8 pmol/L: 74.4% accurate vs 95.6% for hypertonic saline in a head-to-head trial (CARGOx 2023). Use the extremes; send the middle to saline.',
    refs: ['refardt2023'],
  },
};

const ZONE_BG: Record<Tone, string> = {
  neutral: 'bg-slate-300 dark:bg-slate-600',
  warn: 'bg-amber-400',
  info: 'bg-sky-400',
  ok: 'bg-emerald-400',
  danger: 'bg-rose-500',
};

function CopeptinExplorer() {
  const [test, setTest] = useState<CopTest>('arginine');
  const cfg = COPEPTIN[test];
  const [val, setVal] = useState(cfg.start);
  const zone = cfg.zones.find((z) => val <= z.to) ?? cfg.zones[cfg.zones.length - 1];
  const pct = (v: number) => (Math.min(cfg.max, Math.max(0, v)) / cfg.max) * 100;
  let from = 0;
  return (
    <div className="card">
      <Segmented
        label="Test"
        value={test}
        onChange={(t) => {
          setTest(t);
          setVal(COPEPTIN[t].start);
        }}
        options={[
          { value: 'baseline', label: 'Baseline' },
          { value: 'arginine', label: 'Arginine-stimulated' },
          { value: 'saline', label: 'Hypertonic saline-stimulated' },
        ]}
      />
      <div className="mt-4">
        <div className="relative h-9 overflow-hidden rounded-lg" role="img" aria-label={`Copeptin ${val.toFixed(1)} pmol/L: ${zone.label}`}>
          {cfg.zones.map((z) => {
            const left = pct(from);
            const width = pct(z.to) - left;
            from = z.to;
            return <div key={z.label} className={cx('absolute inset-y-0', ZONE_BG[z.tone], z === zone ? 'opacity-100' : 'opacity-45')} style={{ left: `${left}%`, width: `${width}%` }} />;
          })}
          <div className="absolute inset-y-0 w-1 -translate-x-1/2 bg-slate-900 dark:bg-white" style={{ left: `${pct(val)}%` }} />
        </div>
        <div className="relative mt-1 h-4 text-[0.7rem] font-semibold text-slate-600 tabular-nums dark:text-slate-300">
          {cfg.zones.slice(0, -1).map((z) => (
            <span key={z.to} className="absolute -translate-x-1/2" style={{ left: `${pct(z.to)}%` }}>
              {z.to}
            </span>
          ))}
          <span className="absolute right-0">{cfg.max} pmol/L</span>
        </div>
        <label htmlFor="cop-slider" className="label mt-2">
          Copeptin: {val.toFixed(1)} pmol/L
        </label>
        <input id="cop-slider" type="range" min={0} max={cfg.max} step={0.1} value={val} onChange={(e) => setVal(Number(e.target.value))} className="w-full accent-brand-600" />
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <ResultBox tone={zone.tone === 'neutral' ? 'info' : zone.tone} title={zone.label}>
          <p>{cfg.accuracy}</p>
          <Cite ids={cfg.refs} />
        </ResultBox>
        <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">How it is done</div>
          {cfg.protocol}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Apoplexy: where the blood goes decides the signs                     */
/* ------------------------------------------------------------------ */

const NERVES: { n: string; x: number; y: number }[] = [
  { n: 'III', x: 108, y: 184 },
  { n: 'IV', x: 108, y: 202 },
  { n: 'VI', x: 132, y: 200 },
  { n: 'V1', x: 108, y: 226 },
  { n: 'V2', x: 108, y: 246 },
];

function SellaSim() {
  const [up, setUp] = useState(0.55);
  const [lat, setLat] = useState(0.2);
  const cy = 222 - 55 * up;
  const rx = 62 + 55 * lat;
  const ry = 38 + 70 * up;
  const top = cy - ry;
  const left = 260 - rx;
  const chiasm = top < 126;
  const severe = top < 112;
  const hypoth = top < 88;
  const cav = left < 165;
  const signs: { tone: Tone; title: string; body: string }[] = [
    { tone: 'danger', title: 'Sudden severe headache, vomiting; ACTH deficiency', body: 'Hypotension and hyponatraemia from acute cortisol deficiency — the part that kills. Hydrocortisone first.' },
  ];
  if (chiasm) signs.push({ tone: severe ? 'danger' : 'warn', title: severe ? 'Chiasm crushed: severe field loss, falling acuity' : 'Chiasm touched: bitemporal field loss', body: severe ? 'Severe or deteriorating acuity or fields → urgent decompression.' : 'Formal fields and acuity now and serially; decide with the neurosurgeon.' });
  if (cav) signs.push({ tone: 'warn', title: 'Cavernous sinus: ocular palsy', body: 'Third nerve most often (ptosis, dilated pupil, eye down and out); IV and VI give diplopia; V1/V2 facial numbness. Isolated palsies usually recover without surgery.' });
  if (hypoth) signs.push({ tone: 'danger', title: 'Hypothalamus / third ventricle: falling consciousness', body: 'Reduced consciousness or hydrocephalus → emergency surgery.' });
  return (
    <div className="card">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <svg viewBox="0 0 520 320" className="w-full rounded-xl bg-white dark:bg-slate-950" role="img" aria-label={`Coronal view: ${signs.map((s) => s.title).join('; ')}`}>
            <rect x={225} y={44} width={70} height={42} rx={12} className={cx('stroke-2', hypoth ? 'fill-rose-200 stroke-rose-600' : 'fill-violet-100 stroke-violet-300 dark:fill-violet-900/40')} />
            <text x={260} y={62} textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold dark:fill-slate-200">
              3rd ventricle
            </text>
            <text x={260} y={75} textAnchor="middle" className="fill-slate-700 text-[10px] dark:fill-slate-200">
              hypothalamus
            </text>
            <line x1={215} y1={119} x2={150} y2={96} strokeWidth={10} strokeLinecap="round" className={chiasm ? 'stroke-rose-500' : 'stroke-amber-300'} />
            <line x1={305} y1={119} x2={370} y2={96} strokeWidth={10} strokeLinecap="round" className={chiasm ? 'stroke-rose-500' : 'stroke-amber-300'} />
            <rect x={205} y={112} width={110} height={14} rx={7} className={chiasm ? 'fill-rose-500' : 'fill-amber-300'} />
            <text x={260} y={106} textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold dark:fill-slate-200">
              optic chiasm
            </text>
            {[95, 355].map((sx) => (
              <rect key={sx} x={sx} y={168} width={70} height={92} rx={14} className={cx('stroke-2', cav ? 'fill-rose-100 stroke-rose-500 dark:fill-rose-900/40' : 'fill-sky-100 stroke-sky-300 dark:fill-sky-900/40')} />
            ))}
            <text x={130} y={162} textAnchor="middle" className="fill-slate-600 text-[10px] font-semibold dark:fill-slate-300">
              cavernous sinus
            </text>
            <text x={390} y={162} textAnchor="middle" className="fill-slate-600 text-[10px] font-semibold dark:fill-slate-300">
              cavernous sinus
            </text>
            {[140, 380].map((cx0) => (
              <circle key={cx0} cx={cx0} cy={226} r={13} className="fill-rose-200 stroke-rose-400" strokeWidth={2} />
            ))}
            <text x={140} y={230} textAnchor="middle" className="fill-rose-800 text-[9px] font-bold">
              ICA
            </text>
            <text x={380} y={230} textAnchor="middle" className="fill-rose-800 text-[9px] font-bold">
              ICA
            </text>
            {NERVES.flatMap((nv) => [nv, { ...nv, x: 520 - nv.x }]).map((nv, i) => (
              <g key={i}>
                <circle cx={nv.x} cy={nv.y} r={8} className={cav ? 'fill-rose-500' : 'fill-yellow-300'} />
                <text x={nv.x} y={nv.y + 3} textAnchor="middle" className="fill-slate-900 text-[7px] font-bold">
                  {nv.n}
                </text>
              </g>
            ))}
            <rect x={150} y={266} width={220} height={46} rx={10} className="fill-slate-200 dark:fill-slate-800" />
            <text x={260} y={294} textAnchor="middle" className="fill-slate-500 text-[11px] font-semibold">
              sphenoid sinus
            </text>
            <path d="M168 196 Q168 264 260 264 Q352 264 352 196" fill="none" strokeWidth={6} className="stroke-slate-400" />
            <ellipse cx={260} cy={cy} rx={rx} ry={ry} className="fill-rose-500/70 stroke-rose-700 transition-all" strokeWidth={2} />
            <ellipse cx={260} cy={Math.min(250, cy + ry - 10)} rx={34} ry={9} className="fill-amber-300 stroke-amber-500" />
            <text x={260} y={cy + 4} textAnchor="middle" className="fill-white text-[11px] font-bold">
              haemorrhage
            </text>
          </svg>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sella-up" className="label">
                Upward expansion
              </label>
              <input id="sella-up" type="range" min={0} max={1} step={0.01} value={up} onChange={(e) => setUp(Number(e.target.value))} className="w-full accent-rose-600" />
            </div>
            <div>
              <label htmlFor="sella-lat" className="label">
                Lateral expansion
              </label>
              <input id="sella-lat" type="range" min={0} max={1} step={0.01} value={lat} onChange={(e) => setLat(Number(e.target.value))} className="w-full accent-rose-600" />
            </div>
          </div>
          <p className="mt-1 text-xs text-slate-500">Schematic coronal section. Yellow sliver at the base: the compressed normal gland.</p>
        </div>
        <div className="space-y-2" aria-live="polite">
          {signs.map((s) => (
            <ResultBox key={s.title} tone={s.tone} title={s.title}>
              <p>{s.body}</p>
            </ResultBox>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Checkpoint-inhibitor timeline                                        */
/* ------------------------------------------------------------------ */

type Regimen = 'ctla4' | 'pd1' | 'combo';

interface IciRow {
  name: string;
  bar: (r: Regimen) => { start: number; end: number; open?: boolean; faint?: boolean };
  risk: Record<Regimen, string>;
  note: string;
}

const ICI_ROWS: IciRow[] = [
  {
    name: 'Thyroiditis (thyrotoxic phase)',
    bar: () => ({ start: 4, end: 10 }),
    risk: { ctla4: '0.2–5.2%', pd1: '0.6–3.7%', combo: '8.0–11.1%' },
    note: 'Onset ~4–6 weeks (earlier with combination), lasts ~6 weeks. Painless, destructive: β-blocker only, no thionamide.',
  },
  {
    name: 'Hypothyroidism',
    bar: () => ({ start: 8, end: 52, open: true }),
    risk: { ctla4: '2.5–3.8%', pd1: '3.9–8.5%', combo: '10.2–16.4%' },
    note: 'Median onset 8–12 weeks, often after thyroiditis; often permanent. Levothyroxine if FT4 is low and TSH above 10.',
  },
  {
    name: 'Hypophysitis',
    bar: (r) => (r === 'pd1' ? { start: 12, end: 52, open: true } : { start: 6, end: 15 }),
    risk: { ctla4: '1.8–3.3% (ipilimumab under 3 mg/kg) to 4.9–17% (higher doses)', pd1: 'Less common; isolated ACTH deficiency in 97%', combo: 'Highest with ipilimumab-containing regimens' },
    note: 'Anti-CTLA-4: mean onset 10.5 weeks, often several axes. Anti-PD-1: mean 27 weeks, can appear after a year; MRI abnormal in only 18%.',
  },
  {
    name: 'Insulin-deficient diabetes',
    bar: () => ({ start: 0, end: 52, faint: true }),
    risk: { ctla4: 'Rare', pd1: 'Rare (0.8–2.3% in reported series)', combo: 'Rare' },
    note: 'Mostly with PD-1/PD-L1 blockade. Abrupt, often presents as DKA; low C-peptide; permanent insulin.',
  },
  {
    name: 'Primary adrenal insufficiency',
    bar: () => ({ start: 0, end: 52, faint: true }),
    risk: { ctla4: 'Rare', pd1: 'Rare', combo: 'Rare' },
    note: 'Low cortisol with high ACTH and renin: hydrocortisone plus fludrocortisone; no recovery reported.',
  },
];

function IciTimeline() {
  const [reg, setReg] = useState<Regimen>('combo');
  const pct = (w: number) => `${(w / 52) * 100}%`;
  return (
    <div className="card">
      <Segmented
        label="Regimen"
        value={reg}
        onChange={setReg}
        options={[
          { value: 'ctla4', label: 'Anti-CTLA-4 (ipilimumab)' },
          { value: 'pd1', label: 'Anti-PD-1 / PD-L1' },
          { value: 'combo', label: 'Combination' },
        ]}
      />
      <div className="mt-4 space-y-3">
        {ICI_ROWS.map((row) => {
          const b = row.bar(reg);
          return (
            <div key={row.name} className="grid gap-2 md:grid-cols-[13rem_minmax(0,1fr)] md:items-center">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{row.name}</div>
                <div className="text-xs text-slate-500">{row.risk[reg]}</div>
              </div>
              <div>
                <div className="relative h-5 rounded-md bg-slate-100 dark:bg-slate-800">
                  <div
                    className={cx('absolute inset-y-0 rounded-md transition-all', b.faint ? 'bg-slate-400/40' : 'bg-brand-500', b.open && 'rounded-r-none')}
                    style={{ left: pct(b.start), width: pct(b.end - b.start), backgroundImage: b.open ? 'linear-gradient(to right, transparent 70%, rgba(255,255,255,0.6))' : undefined }}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{row.note}</p>
              </div>
            </div>
          );
        })}
        <div className="grid md:grid-cols-[13rem_minmax(0,1fr)]">
          <span />
          <div className="flex justify-between text-[0.7rem] text-slate-500 tabular-nums">
            <span>0</span>
            <span>13</span>
            <span>26</span>
            <span>39</span>
            <span>52+ weeks</span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Bars: typical onset windows. Any of these can appear at any time, including after the drug stops. <Cite ids={['husebye2022']} />
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Prolactin hook effect                                                */
/* ------------------------------------------------------------------ */

/** Illustrative hook threshold (ng/mL). Real thresholds depend on the assay. */
const HOOK = 2000;
const reads = (c: number) => (c <= HOOK ? c : (HOOK * HOOK) / c);

function HookEffect() {
  const [logC, setLogC] = useState(Math.log10(64000));
  const c = 10 ** logC;
  const raw = reads(c);
  const diluted = reads(c / 100) * 100;
  const W = 520;
  const H = 280;
  const pad = { l: 52, r: 14, t: 12, b: 36 };
  const x = (v: number) => pad.l + ((Math.log10(v) - 1) / 5) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - Math.log10(Math.max(1, v)) / 6) * (H - pad.t - pad.b);
  const curve = Array.from({ length: 101 }, (_, i) => 10 ** (1 + i * 0.05))
    .map((v, i) => `${i ? 'L' : 'M'}${x(v).toFixed(1)},${y(reads(v)).toFixed(1)}`)
    .join(' ');
  const hooked = c > HOOK;
  const stalkRange = raw < 94;
  const n = (v: number) => (v >= 1000 ? Math.round(v).toLocaleString('en-GB') : v >= 100 ? Math.round(v).toString() : v.toFixed(0));
  return (
    <div className="card">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-white dark:bg-slate-950" role="img" aria-label={`True prolactin ${n(c)} ng/mL reads ${n(raw)} undiluted and ${n(diluted)} after 1:100 dilution`}>
            <rect x={pad.l} y={y(94)} width={W - pad.l - pad.r} height={y(1) - y(94)} className="fill-amber-500/10" />
            <text x={W - pad.r - 4} y={y(94) + 12} textAnchor="end" className="fill-amber-700 text-[10px] font-semibold dark:fill-amber-300">
              range of stalk compression
            </text>
            <line x1={x(10)} y1={y(10)} x2={x(1e6)} y2={y(1e6)} strokeDasharray="5 4" className="stroke-slate-400" />
            <text x={x(2e5)} y={y(2e5) + 16} textAnchor="end" className="fill-slate-500 text-[10px]">
              true value
            </text>
            <path d={curve} fill="none" strokeWidth={3} className="stroke-brand-600 dark:stroke-brand-400" />
            <line x1={x(c)} x2={x(c)} y1={pad.t} y2={H - pad.b} className="stroke-slate-900/25 dark:stroke-white/25" />
            <circle cx={x(c)} cy={y(raw)} r={7} className="fill-rose-600 stroke-white" strokeWidth={2} />
            <circle cx={x(c)} cy={y(diluted)} r={7} className="fill-emerald-600 stroke-white" strokeWidth={2} />
            {[10, 100, 1000, 1e4, 1e5, 1e6].map((t) => (
              <text key={t} x={x(t)} y={H - pad.b + 16} textAnchor="middle" className="fill-slate-500 text-[10px]">
                {t >= 1000 ? `${t / 1000}k` : t}
              </text>
            ))}
            {[1, 10, 100, 1000, 1e4, 1e5, 1e6].map((t) => (
              <text key={t} x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="fill-slate-500 text-[10px]">
                {t >= 1000 ? `${t / 1000}k` : t}
              </text>
            ))}
            <text x={(pad.l + W - pad.r) / 2} y={H - 3} textAnchor="middle" className="fill-slate-600 text-[12px] font-semibold dark:fill-slate-300">
              True prolactin (ng/mL, log scale)
            </text>
            <text x={12} y={(pad.t + H - pad.b) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(pad.t + H - pad.b) / 2})`} className="fill-slate-600 text-[12px] font-semibold dark:fill-slate-300">
              Reported (ng/mL)
            </text>
          </svg>
          <label htmlFor="hook-slider" className="label mt-3">
            True prolactin: {n(c)} ng/mL
          </label>
          <input id="hook-slider" type="range" min={1} max={5.7} step={0.01} value={logC} onChange={(e) => setLogC(Number(e.target.value))} className="w-full accent-brand-600" />
        </div>
        <div className="space-y-3" aria-live="polite">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Undiluted report" value={n(raw)} unit="ng/mL" tone={hooked ? 'danger' : 'neutral'} />
            <Stat label="Diluted 1:100" value={n(diluted)} unit="ng/mL" tone="ok" />
          </div>
          {hooked ? (
            <ResultBox tone="danger" title={stalkRange ? 'Looks like stalk compression — it is not' : 'Falsely low'}>
              <p>So much prolactin saturates both antibodies of the one-step sandwich assay that the signal falls. Diluting the sample restores the true value: a macroprolactinoma that needs cabergoline, not surgery.</p>
            </ResultBox>
          ) : (
            <ResultBox tone="ok" title="No hook">
              <p>Below the assay’s hook threshold, dilution returns the same answer.</p>
            </ResultBox>
          )}
          <p className="text-xs text-slate-500">Schematic: the hook threshold differs between assays. 1 ng/mL ≈ 21.2 mU/L.</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export default function Pituitary() {
  return (
    <ModuleShell id="pituitary">
      <Section id="hyponatremia" lead="Three questions, in order: is it really hypotonic, how sick is the brain, and why can't the kidney get rid of water?">
        <FlowRow>
          <FlowNode title="Hypotonic?" sub={'Serum osm < 275 mOsm/kg'} tone="info" />
          <FlowArrow />
          <FlowNode title="Symptoms?" sub="Severe → treat before diagnosing" tone="danger" />
          <FlowArrow />
          <FlowNode title="Why?" sub="Urine osm, urine Na, volume, cortisol, TSH" tone="neutral" />
        </FlowRow>
        <KeyNumbers
          items={[
            { value: '< 275', label: 'mOsm/kg serum: hypotonic — the only kind that swells the brain' },
            { value: '≤ 100', label: 'mOsm/kg urine: ADH is off — too much water or too little solute' },
            { value: '≤ 30', label: 'mmol/L urine Na (no diuretic): low effective arterial volume' },
            { value: '< 125', label: 'mmol/L: profound (125–129 moderate, 130–135 mild)', tone: 'warn' },
          ]}
        />
        <DecisionTree tree={HYPONATREMIA_TREE} />
        <WaterBalanceLab />
        <CompareTable
          caption="Read the urine"
          columns={['Means', 'Think of']}
          rows={[
            { label: 'U-osm ≤ 100 mOsm/kg', cells: ['ADH appropriately suppressed', 'Primary polydipsia; low solute intake (tea and toast, beer)'] },
            { label: 'U-osm > 100, U-Na ≤ 30', cells: ['Kidney avidly holding sodium: low effective arterial volume', 'Vomiting, diarrhoea, heart failure, cirrhosis, nephrotic syndrome'] },
            { label: 'U-osm > 100, U-Na > 30', cells: ['Renal sodium loss or inappropriate ADH', 'SIAD, diuretics, adrenal insufficiency, severe hypothyroidism, salt wasting, vomiting with bicarbonaturia'] },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pitfall" title="Check cortisol before you call it SIAD" refs={['spasovski2014', 'fleseriu2016']}>
            ACTH deficiency mimics SIAD exactly: euvolaemic, concentrated urine, high urine sodium. Hydrocortisone corrects it — and can unleash a brisk water diuresis, so plan for rapid correction.
          </Callout>
          <Callout kind="pitfall" title="Measure tonicity, don't assume it" refs={['spasovski2014', 'hillier1999']}>
            Hyperglycaemia drags water out of cells (correct Na by 1.6–2.4 per 100 mg/dL glucose). Severe hyperlipidaemia or paraprotein falsely lowers Na on indirect electrodes; a blood-gas (direct electrode) sodium is correct.
          </Callout>
        </div>
      </Section>

      <Section id="correction" lead="Raise sodium fast enough to protect the brain from swelling, never so fast that it demyelinates. Plan the volume, then track every result against the ceiling.">
        <KeyNumbers
          items={[
            { value: '+4–6', label: 'mmol/L within hours relieves severe symptoms', tone: 'ok' },
            { value: '10 / 24 h', label: 'standard ceiling (18 in 48 h)', tone: 'warn' },
            { value: '8 / 24 h', label: 'ceiling with high ODS risk: Na ≤ 105, alcohol, malnutrition, hypokalaemia, liver disease', tone: 'danger' },
            { value: '10 mL/kg', label: '5% dextrose over 1 h to re-lower, ± desmopressin 2 µg IV' },
          ]}
        />
        <SodiumPlannerTool />
        <CorrectionTracker />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pitfall" title="The aquaresis trap">
            Restore volume, stop a thiazide or desmopressin, replace cortisol, or relieve nausea and pain, and ADH switches off. Dilute urine then pours out and sodium can overshoot within hours. Measure urine output hourly; a sudden rise is the cue to recheck Na and consider desmopressin.
          </Callout>
          <Callout kind="evidence" title="Under-correction also harms" refs={['ayus2025', 'salsa2021']}>
            In 16 cohort studies (11,811 patients with Na &lt; 120–125), correction of ≥ 8–10 mmol/L in 24 h was associated with fewer in-hospital deaths than slower correction (OR 0.67) and no significant rise in osmotic demyelination. Observational — it argues against timidity, not against the ceilings. Bolus hypertonic saline (SALSA) overcorrected no more than a slow infusion.
          </Callout>
        </div>
      </Section>

      <Section id="siad" lead="Fix the cause, then restrict fluid if the urine allows it; otherwise add solute or block the receptor.">
        <Steps
          items={[
            { title: 'Confirm and find the cause', body: 'Hypotonic, urine osm > 100, urine Na > 30, euvolaemic, normal TSH and cortisol, no recent diuretic. Look for drugs (SSRIs, carbamazepine/oxcarbazepine, cyclophosphamide, vincristine, MDMA), lung disease and small-cell cancer, CNS disease, pain, nausea, surgery.', refs: ['spasovski2014'] },
            { title: 'Fluid restriction, sized by the Furst ratio', body: 'Below 0.5: about 1 L/day. 0.5–1: about 500 mL/day. Above 1: restriction alone will fail.', refs: ['verbalis2013'] },
            { title: 'Add solute', body: 'Oral urea 0.25–0.5 g/kg/day, or a low-dose loop diuretic with oral salt. Lithium and demeclocycline are not recommended.', tone: 'ok', refs: ['spasovski2014'] },
            { title: 'Vaptan (US panel)', body: 'Tolvaptan 15 mg once daily, started in hospital, with no fluid restriction in the first 24 h; monitor Na closely — overcorrection is common. Avoid in liver disease; limit to 30 days. The European guideline advises against vaptans in moderate or profound hyponatraemia.', tone: 'warn', refs: ['verbalis2013', 'spasovski2014'] },
            { title: 'Emerging: SGLT2 inhibitor', body: 'Empagliflozin 25 mg raised Na by 4.1 mmol/L more than placebo over 4 weeks in 14 outpatients with chronic SIAD (crossover RCT). Promising, not yet standard.', tone: 'info', refs: ['refardt2023sglt2'] },
          ]}
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <FurstTool />
          <SalineInSiad />
        </div>
        <Callout kind="pearl" title="Urea, in numbers" refs={['berl2008']}>
          30 g of urea is about 500 mOsm. At a fixed urine osmolality of 500, that carries out one extra litre of water a day — the scenario in the water-balance lab above.
        </Callout>
      </Section>

      <Section id="polyuria" lead="First prove it is a water diuresis, then let copeptin separate AVP deficiency, AVP resistance and primary polydipsia.">
        <FlowRow>
          <FlowNode title="Polyuria?" sub={'> 50 mL/kg/day, urine osm < 800'} tone="info" />
          <FlowArrow />
          <FlowNode title="Not solute?" sub="Glucose, urea, mannitol excluded" tone="neutral" />
          <FlowArrow />
          <FlowNode title="Copeptin" sub="Baseline, then stimulated" tone="ok" />
        </FlowRow>
        <DecisionTree tree={POLYURIA_TREE} />
        <CopeptinExplorer />
        <KeyNumbers
          items={[
            { value: '96.5%', label: 'accuracy of saline-stimulated copeptin vs 76.6% for water deprivation', tone: 'ok' },
            { value: '74.4%', label: 'arginine-stimulated copeptin vs 95.6% for saline, head to head' },
            { value: '> 21.4', label: 'pmol/L baseline copeptin: AVP resistance' },
            { value: '≥ 150', label: 'mmol/L Na before the saline-stimulated sample is valid' },
          ]}
        />
        <CompareTable
          caption="Three causes of hypotonic polyuria"
          columns={['AVP deficiency', 'AVP resistance', 'Primary polydipsia']}
          rows={[
            { label: 'Old name', cells: ['Central diabetes insipidus', 'Nephrogenic diabetes insipidus', '—'] },
            { label: 'Causes', cells: ['Pituitary surgery, tumours, infiltration, hypophysitis, trauma, genetic', 'Lithium, hypercalcaemia, hypokalaemia, relieved obstruction, genetic', 'Psychiatric illness, dry mouth, habit, hypothalamic thirst disorders'] },
            { label: 'Copeptin', cells: ['Low, fails to rise', 'High at baseline', 'Rises normally with stimulation'] },
            { label: 'Treatment', cells: ['Desmopressin; one delayed dose a week to let water escape', 'Remove the cause; thiazide + low salt ± NSAID', 'Reduce intake gradually; treat the cause'] },
            { label: 'Danger', cells: ['Hypernatraemia if a dose is missed or the patient cannot drink', 'Hypernatraemia without water access', 'Desmopressin causes severe hyponatraemia'] },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="danger" title="Never omit desmopressin in AVP deficiency">
            If the patient is nil by mouth, unconscious or cannot sense thirst, a missed dose means hypernatraemia within hours. Prescribe it, give IV fluids by measured losses, and check Na at least daily.
          </Callout>
          <Callout kind="pitfall" title="Cortisol deficiency hides AVP deficiency" refs={['husebye2022']}>
            Without cortisol the kidney cannot excrete free water, so polyuria may only appear once hydrocortisone is started. Watch urine output after starting replacement.
          </Callout>
        </div>
        <FreeWaterTool />
      </Section>

      <Section id="apoplexy" lead="Bleeding into a pituitary adenoma: a headache that can blind and an ACTH deficiency that can kill. Move the haemorrhage and watch the signs change.">
        <SellaSim />
        <Steps
          items={[
            { title: 'Stabilise, draw bloods, give hydrocortisone', body: 'Random cortisol, TSH, FT4, prolactin, IGF-1, LH, FSH, testosterone or oestradiol, electrolytes, renal and liver function, blood count, clotting. Hydrocortisone for haemodynamic instability, altered consciousness, reduced acuity or severe field loss: 100–200 mg IV then 2–4 mg/h, or 100 mg IM then 50–100 mg IM every 6 h.', tone: 'danger', refs: ['baldeweg2016'] },
            { title: 'Exclude the mimics, then image', body: 'CT brain ± lumbar puncture if subarachnoid haemorrhage or meningitis is still possible. Pituitary MRI confirms apoplexy in over 90%; dedicated pituitary CT only if MRI is impossible.', refs: ['baldeweg2016'] },
            { title: 'Eyes and team', body: 'Bedside acuity and fields now, formal neuro-ophthalmology once stable; transfer to the joint neurosurgical–endocrine unit.', refs: ['baldeweg2016'] },
            { title: 'Operate or observe', body: 'Consider surgery, after steroid cover, for severely reduced acuity, severe and persistent field defects, or falling consciousness; otherwise observe closely and operate if the patient fails to stabilise. Isolated ocular palsies usually recover without surgery.', tone: 'warn', refs: ['baldeweg2016', 'biagetti2026'] },
            { title: 'Afterwards', body: 'Full endocrine review at 4–8 weeks, MRI at 3–6 months, then yearly review: deficits often persist and tumours can regrow.', refs: ['rajasekaran2011'] },
          ]}
        />
        <KeyNumbers
          items={[
            { value: '2 in 3', label: 'have acute ACTH deficiency — the main cause of death', tone: 'danger' },
            { value: '~80%', label: 'had no known pituitary tumour before the event' },
            { value: '69%', label: 'operated in a 301-patient multicentre cohort (2025)' },
            { value: '14.8% vs 3.3%', label: 'permanent AVP deficiency after surgery vs conservative care', tone: 'warn' },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="evidence" title="Conservative care is reasonable for many" refs={['biagetti2026', 'biagetti2025']}>
            Without worsening vision or consciousness, outcomes after watchful management are comparable in observational series, and surgery carries more permanent AVP deficiency. The Pituitary Apoplexy Score (consciousness, acuity, fields, ocular palsy) standardises serial assessment but misses persistent headache and evolving vision — it guides, it does not decide.
          </Callout>
          <Callout kind="pearl" title="Think of it when the headache has a trigger" refs={['baldeweg2016']}>
            Hypertension, major surgery (especially coronary bypass), dynamic pituitary testing, anticoagulation or coagulopathy, pregnancy and head trauma. It mimics subarachnoid haemorrhage and meningitis — fever, neck stiffness and photophobia can all occur.
          </Callout>
        </div>
      </Section>

      <Section id="ici" lead="Immunotherapy attacks the glands too. Pick the regimen to see which gland is at risk, and when.">
        <IciTimeline />
        <Steps
          items={[
            { title: 'Before every cycle', body: 'TSH, FT4, 08:00 cortisol, glucose and Na/K/Ca at baseline and every 4–6 weeks; add ACTH, LH/FSH, sex steroids, prolactin and HbA1c at baseline.', refs: ['husebye2022'] },
            { title: 'Unwell? Treat as adrenal crisis', body: 'Hydrocortisone 100 mg IV/IM then 50 mg every 6 h, with fluids — after drawing cortisol and ACTH, without waiting for results.', tone: 'danger', refs: ['husebye2022'] },
            { title: 'Hydrocortisone before levothyroxine', body: 'In hypophysitis, exclude or treat ACTH deficiency before starting levothyroxine; dose levothyroxine by FT4, not TSH.', tone: 'warn', refs: ['husebye2022'] },
            { title: 'Replacement, not immunosuppression', body: 'Hydrocortisone 15–25 mg/day for ACTH deficiency. High-dose glucocorticoids only for chiasm compression, severe thyrotoxicosis or severe eye disease.', refs: ['husebye2022'] },
            { title: 'Keep the cancer treatment going', body: 'A controlled endocrinopathy is not a reason to stop or delay the checkpoint inhibitor.', tone: 'ok', refs: ['husebye2022'] },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pitfall" title="Was it the steroid?" refs={['husebye2022']}>
            Prednisolone ≥ 7.5 mg/day (or equivalent) for more than 3 weeks for another immune-related toxicity suppresses the HPA axis. A low cortisol may be iatrogenic — but never stop the steroid abruptly without testing.
          </Callout>
          <Callout kind="pearl" title="They cluster" refs={['husebye2022']}>
            One endocrinopathy raises the odds of another: re-screen thyroid, adrenal and glucose with a low threshold whenever symptoms change.
          </Callout>
        </div>
      </Section>

      <Section id="prolactin" lead="Most prolactin mistakes are laboratory mistakes. Slide the true prolactin and watch the assay lie.">
        <HookEffect />
        <CompareTable
          caption="Why is prolactin high?"
          columns={['Clue', 'What to do']}
          rows={[
            { label: 'Pregnancy, breastfeeding, stressful draw', cells: ['Physiological; usually mild', 'Pregnancy test; repeat a calm sample'] },
            { label: 'Drugs', cells: ['Antipsychotics (risperidone, amisulpride, haloperidol), metoclopramide, domperidone, opioids, verapamil', 'Stop or switch only with the prescriber; image if the drug cannot be stopped'] },
            { label: 'Hypothyroidism, CKD, cirrhosis', cells: ['High TSH; low eGFR', 'Treat the cause and recheck'] },
            { label: 'Macroprolactin', cells: ['High result without galactorrhoea or cycle disturbance', 'PEG precipitation: normal monomeric prolactin means no treatment'] },
            { label: 'Stalk compression', cells: ['Below ~94 ng/mL (2,000 mU/L) in 98.7% of 226 non-functioning macroadenomas', 'Exclude the hook effect first; surgery if the chiasm is compressed'] },
            { label: 'Prolactinoma', cells: ['Rises with tumour size; very high values settle the diagnosis', 'Cabergoline first, even with chiasm compression'] },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pitfall" title="Large mass, modest prolactin?" refs={['petersenn2023', 'karavitaki2006']}>
            Ask the lab to repeat at 1:100 dilution before anyone books surgery. Above ~94 ng/mL with a macroadenoma, a prolactinoma is the likely diagnosis.
          </Callout>
          <Callout kind="pearl" title="Treating a prolactinoma" refs={['petersenn2023']}>
            Cabergoline is first-line; surgery is an alternative for selected micro- or well-circumscribed macroadenomas in expert hands. Warn every patient about impulse-control disorders (gambling, shopping, hypersexuality).
          </Callout>
        </div>
      </Section>
    </ModuleShell>
  );
}
