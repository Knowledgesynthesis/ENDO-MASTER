import { useState } from 'react';
import { correctionLimits, freeWaterDeficit, furstRatio, highOdsRisk, INFUSATES, predictedSodiumChange, totalBodyWater, trackCorrection, volumeForRise, type CorrectionStatus, type NaPoint, type OdsRiskFactors, type Sex } from '../../lib/clinical/sodium';
import { BulletList, Card, Cite, cx, fmt, NumberField, ResultBox, Segmented, Stat, Toggle, type Tone } from '../ui/primitives';

const ODS_LABELS: Record<keyof OdsRiskFactors, string> = {
  naAtOrBelow105: 'Na ≤ 105 mmol/L',
  hypokalemia: 'Hypokalaemia',
  alcoholUseDisorder: 'Alcohol use disorder',
  malnutrition: 'Malnutrition',
  advancedLiverDisease: 'Advanced liver disease',
};

export function SodiumPlannerTool() {
  const [na, setNa] = useState<number | null>(114);
  const [weight, setWeight] = useState<number | null>(60);
  const [sex, setSex] = useState<Sex>('female');
  const [older, setOlder] = useState(true);
  const [infId, setInfId] = useState('hs3');
  const [volume, setVolume] = useState<number | null>(150);
  const [target, setTarget] = useState<number | null>(5);
  const [risk, setRisk] = useState<OdsRiskFactors>({ naAtOrBelow105: false, hypokalemia: true, alcoholUseDisorder: false, malnutrition: false, advancedLiverDisease: false });

  const inf = INFUSATES.find((i) => i.id === infId)!;
  const tbw = weight != null ? totalBodyWater(weight, sex, older) : null;
  const delta = na != null && tbw != null && volume != null ? predictedSodiumChange(na, inf, volume / 1000, tbw) : null;
  const vol = na != null && tbw != null && target != null ? volumeForRise(na, inf, target, tbw) : null;
  const effectiveRisk = { ...risk, naAtOrBelow105: risk.naAtOrBelow105 || (na != null && na <= 105) };
  const high = highOdsRisk(effectiveRisk);
  const limits = correctionLimits(high);
  const pct = (v: number) => `${Math.min(100, Math.max(0, (v / 14) * 100))}%`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Patient">
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Serum sodium" value={na} onChange={setNa} unit="mmol/L" />
          <NumberField label="Weight" value={weight} onChange={setWeight} unit="kg" />
          <Segmented
            label="Sex"
            size="sm"
            value={sex}
            onChange={setSex}
            options={[
              { value: 'female', label: 'Female' },
              { value: 'male', label: 'Male' },
            ]}
          />
          <div className="flex items-end">
            <Toggle label="Older adult" checked={older} onChange={setOlder} />
          </div>
          <div className="col-span-2">
            <div className="label">Osmotic demyelination risk factors</div>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {(Object.keys(ODS_LABELS) as (keyof OdsRiskFactors)[]).map((k) => (
                <Toggle key={k} label={ODS_LABELS[k]} checked={effectiveRisk[k]} onChange={(v) => setRisk((r) => ({ ...r, [k]: v }))} />
              ))}
            </div>
          </div>
          <div className="col-span-2">
            <label className="label" htmlFor="infusate">
              Fluid
            </label>
            <select id="infusate" className="input" value={infId} onChange={(e) => setInfId(e.target.value)}>
              {INFUSATES.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.label} (Na {i.na}
                  {i.k ? ` + K ${i.k}` : ''} mmol/L)
                </option>
              ))}
            </select>
          </div>
          <NumberField label="Volume given" value={volume} onChange={setVolume} unit="mL" />
          <NumberField label="Target rise" value={target} onChange={setTarget} unit="mmol/L" />
        </div>
      </Card>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Total body water" value={fmt(tbw, 1)} unit="L" />
          <Stat label={`Δ Na for ${volume ?? '—'} mL`} value={delta == null ? '—' : `${delta >= 0 ? '+' : ''}${fmt(delta, 1)}`} unit="mmol/L" tone={delta != null && delta > limits.limit24h ? 'danger' : 'neutral'} />
          <Stat label={`Volume for +${target ?? '—'}`} value={vol == null ? 'n/a' : fmt(vol * 1000, 0)} unit={vol == null ? '' : 'mL'} />
        </div>
        <div className="card">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-900 dark:text-white">24-hour correction budget</span>
            <span className={cx('rounded-full px-2 py-0.5 text-xs font-bold', high ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200')}>{high ? 'High ODS risk' : 'Standard risk'}</span>
          </div>
          <div className="relative h-8 rounded-full bg-slate-100 dark:bg-slate-800" role="img" aria-label={`Goal ${limits.goal24h}, limit ${limits.limit24h} mmol/L in 24 hours`}>
            <div className="absolute inset-y-0 rounded-full bg-emerald-400/60" style={{ left: pct(4), width: `calc(${pct(high ? 6 : 8)} - ${pct(4)})` }} />
            <div className="absolute inset-y-0 w-1 bg-rose-600" style={{ left: pct(limits.limit24h) }} />
            {delta != null && delta > 0 && <div className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900 dark:bg-white" style={{ left: pct(delta) }} title="predicted rise" />}
          </div>
          <div className="mt-1 flex justify-between text-[0.7rem] text-slate-500 tabular-nums">
            <span>0</span>
            <span>4</span>
            <span>8</span>
            <span>12</span>
            <span>14 mmol/L</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            Goal {limits.goal24h} per day; limit <strong>{limits.limit24h} mmol/L in any 24 h</strong>
            {limits.limit48h ? ` and ${limits.limit48h} in 48 h` : ''}. The formula ignores urine: once the ADH stimulus resolves (volume repletion, stopping thiazide, cortisol replacement) a water diuresis can raise Na far faster — measure Na every 2–4 h and urine output hourly.
          </p>
        </div>
        <ResultBox tone="danger" title="Severe symptoms (seizure, coma, vomiting, cardiorespiratory distress)">
          <BulletList
            items={[
              '3% NaCl 150 mL IV over 20 min; recheck Na; repeat up to 2 more times until Na has risen ~5 mmol/L or symptoms resolve (European 2014). US panel: 100 mL over 10 min ×3.',
              'Rapid boluses were as safe as a slow infusion for overcorrection (17% vs 24%, NS) and needed less re-lowering therapy (41% vs 57%) in SALSA.',
              'Overcorrected? Stop the hypertonic fluid, give 10 mL/kg electrolyte-free water (5% dextrose) over 1 h and consider desmopressin 2 µg IV (no more often than every 8 h).',
            ]}
          />
          <Cite ids={['spasovski2014', 'verbalis2013', 'salsa2021']} />
        </ResultBox>
      </div>
    </div>
  );
}

export function FreeWaterTool() {
  const [na, setNa] = useState<number | null>(158);
  const [weight, setWeight] = useState<number | null>(70);
  const [sex, setSex] = useState<Sex>('male');
  const [older, setOlder] = useState(true);
  const tbw = weight != null ? totalBodyWater(weight, sex, older) : null;
  const def = na != null && tbw != null ? freeWaterDeficit(na, tbw) : null;
  return (
    <Card title="Hypernatraemia: free-water deficit">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Serum sodium" value={na} onChange={setNa} unit="mmol/L" />
        <NumberField label="Weight" value={weight} onChange={setWeight} unit="kg" />
        <Segmented
          label="Sex"
          size="sm"
          value={sex}
          onChange={setSex}
          options={[
            { value: 'male', label: 'Male' },
            { value: 'female', label: 'Female' },
          ]}
        />
        <div className="flex items-end">
          <Toggle label="Older adult" checked={older} onChange={setOlder} />
        </div>
      </div>
      {def != null && (
        <div className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <p className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">{fmt(def, 1)} L</p>
          <p>Deficit = TBW × (Na/140 − 1). Give it plus ongoing losses (urine, insensible ~0.5–1 L/day), and recheck Na every 4–6 h.</p>
          <p>
            Adults: do not under-treat. Cohort studies found no cerebral oedema attributable to correction faster than 0.5 mmol/L/h; a 2025 meta-analysis reported no major neurological complications below 1 mmol/L/h and lower mortality when severe hypernatraemia was corrected quickly. The old 0.5 mmol/L/h limit comes from children, in whom it still applies. <Cite ids={['kitisin2025', 'feigin2023', 'chauhan2019']} />
          </p>
        </div>
      )}
    </Card>
  );
}

export function FurstTool() {
  const [uNa, setUNa] = useState<number | null>(85);
  const [uK, setUK] = useState<number | null>(40);
  const [sNa, setSNa] = useState<number | null>(124);
  const r = uNa != null && uK != null && sNa != null && sNa > 0 ? furstRatio(uNa, uK, sNa) : null;
  return (
    <Card title="Will fluid restriction work? (Furst ratio)">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <NumberField label="Urine Na" value={uNa} onChange={setUNa} unit="mmol/L" />
        <NumberField label="Urine K" value={uK} onChange={setUK} unit="mmol/L" />
        <NumberField label="Serum Na" value={sNa} onChange={setSNa} unit="mmol/L" />
      </div>
      {r && (
        <div className="mt-4">
          <ResultBox tone={r.ratio > 1 ? 'danger' : r.ratio >= 0.5 ? 'warn' : 'ok'} title={`(U-Na + U-K) / S-Na = ${fmt(r.ratio, 2)}`}>
            <p>{r.advice}</p>
          </ResultBox>
        </div>
      )}
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Urine osmolality &gt; 500 mOsm/kg also predicts failure of restriction alone.</p>
    </Card>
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

export function CorrectionTracker() {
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
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <div className="lg:col-start-1 lg:row-start-1">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-white dark:bg-slate-950" role="img" aria-label={`Sodium rose ${t.rise} mmol/L by hour ${last.h}; ceiling ${t.ceiling}`}>
            <rect x={x(0)} y={y(b0 + (high ? 6 : 8))} width={x(24) - x(0)} height={y(b0 + 4) - y(b0 + (high ? 6 : 8))} className="fill-emerald-500/15" />
            <text x={x(24) - 4} y={y(b0 + 4) - 4} textAnchor="end" className="fill-emerald-700 text-[10px] font-semibold dark:fill-emerald-300">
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
        <div className="space-y-3 lg:col-start-2 lg:row-span-2 lg:row-start-1">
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
        </div>
        <div className="lg:col-start-1 lg:row-start-2" aria-live="polite">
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
