import { useState } from 'react';
import { correctionLimits, freeWaterDeficit, furstRatio, highOdsRisk, INFUSATES, predictedSodiumChange, totalBodyWater, volumeForRise, type OdsRiskFactors, type Sex } from '../../lib/clinical/sodium';
import { BulletList, Card, Cite, cx, fmt, NumberField, ResultBox, Segmented, Stat, Toggle } from '../ui/primitives';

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
          <p>Deficit = TBW × (Na/140 − 1). Add ongoing losses (urine, insensible ~0.5–1 L/day). In chronic hypernatraemia lower Na by ≤ 10 mmol/L per 24 h; acute (&lt; 48 h) can be corrected faster.</p>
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
      <div className="grid grid-cols-3 gap-3">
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
