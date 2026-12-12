import { useCallback, useState } from 'react';
import { LabMap, type Zone } from '../viz/LabMap';
import { assessGlucocorticoidExposure, COSYNTROPIN_CUTOFFS, CORTISOL_NMOL_PER_UGDL, fromPrednisoneEquivalent, interpretCosyntropin, interpretRecoveryCortisol, STEROIDS, toPrednisoneEquivalent, triageIncidentaloma, type CortisolAssay, type Steroid } from '../../lib/clinical/adrenal';
import { BulletList, Card, Cite, cx, fmt, NumberField, ResultBox, Segmented, Toggle } from '../ui/primitives';

function CortisolInput({ label, valueUgdl, onChange }: { label: string; valueUgdl: number | null; onChange: (v: number | null) => void }) {
  const [unit, setUnit] = useState<'ug' | 'nmol'>('ug');
  const shown = valueUgdl == null ? null : unit === 'ug' ? valueUgdl : Math.round(valueUgdl * CORTISOL_NMOL_PER_UGDL);
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-[9rem] flex-1">
        <NumberField label={label} value={shown} onChange={(v) => onChange(v == null ? null : unit === 'ug' ? v : v / CORTISOL_NMOL_PER_UGDL)} unit={unit === 'ug' ? 'µg/dL' : 'nmol/L'} />
      </div>
      <Segmented
        size="sm"
        value={unit}
        onChange={setUnit}
        options={[
          { value: 'ug', label: 'µg/dL' },
          { value: 'nmol', label: 'nmol/L' },
        ]}
      />
    </div>
  );
}

export function CosyntropinTool() {
  const [peak, setPeak] = useState<number | null>(16.2);
  const [assay, setAssay] = useState<CortisolAssay>('elecsys-ii');
  const [custom, setCustom] = useState<number | null>(15);
  const [estrogen, setEstrogen] = useState(false);
  const [lowCbg, setLowCbg] = useState(false);
  const [recent, setRecent] = useState(false);
  const r = peak == null ? null : interpretCosyntropin({ peakUgdl: peak, assay, customCutoff: custom ?? undefined, oralEstrogen: estrogen, lowBindingProtein: lowCbg, recentPituitaryInsult: recent });
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="250 µg cosyntropin (Synacthen) test">
        <div className="space-y-3">
          <CortisolInput label="Peak cortisol (30 or 60 min)" valueUgdl={peak} onChange={setPeak} />
          <div>
            <label className="label" htmlFor="assay">
              Cortisol assay
            </label>
            <select id="assay" className="input" value={assay} onChange={(e) => setAssay(e.target.value as CortisolAssay)}>
              {Object.entries(COSYNTROPIN_CUTOFFS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label} — {v.cutoff} µg/dL
                </option>
              ))}
              <option value="custom">My laboratory’s validated cut-off</option>
            </select>
          </div>
          {assay === 'custom' && <NumberField label="Laboratory cut-off" value={custom} onChange={setCustom} unit="µg/dL" />}
          <Toggle label="Oral oestrogen / pregnancy" checked={estrogen} onChange={setEstrogen} />
          <Toggle label="Low binding proteins" hint="cirrhosis, nephrotic syndrome, critical illness" checked={lowCbg} onChange={setLowCbg} />
          <Toggle label="Pituitary insult < 4–6 weeks ago" hint="surgery, apoplexy" checked={recent} onChange={setRecent} />
        </div>
      </Card>
      <div className="space-y-4">
        {r && (
          <ResultBox tone={r.pass ? 'ok' : 'danger'} title={`${fmt(peak, 1)} µg/dL ${r.pass ? '≥' : '<'} ${r.cutoff} µg/dL cut-off`}>
            <p className="font-semibold">{r.verdict}</p>
            <BulletList items={r.caveats} />
          </ResultBox>
        )}
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Newer monoclonal immunoassays and LC-MS/MS read lower than the polyclonal assays behind the classic 18 µg/dL (500 nmol/L) threshold; applying 18 to them over-diagnoses adrenal insufficiency. <Cite ids={['javorsky2021', 'bornstein2016']} />
        </p>
      </div>
    </div>
  );
}

const STEROID_KEYS = Object.keys(STEROIDS) as Steroid[];

export function SteroidTool() {
  const [drug, setDrug] = useState<Steroid>('prednisone');
  const [dose, setDose] = useState<number | null>(20);
  const [weeks, setWeeks] = useState<number | null>(8);
  const pred = dose != null ? toPrednisoneEquivalent(drug, dose) : null;
  const exposure = dose != null && weeks != null ? assessGlucocorticoidExposure(drug, dose, weeks) : null;
  const maxPred = Math.max(pred ?? 0, 10);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Equivalent doses">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="steroid">
              Glucocorticoid
            </label>
            <select id="steroid" className="input" value={drug} onChange={(e) => setDrug(e.target.value as Steroid)}>
              {STEROID_KEYS.map((k) => (
                <option key={k} value={k}>
                  {STEROIDS[k].label}
                </option>
              ))}
            </select>
          </div>
          <NumberField label="Daily dose" value={dose} onChange={setDose} unit="mg/day" />
          <NumberField label="Duration so far" value={weeks} onChange={setWeeks} unit="weeks" />
        </div>
        {pred != null && (
          <div className="mt-4 space-y-1.5">
            {STEROID_KEYS.filter((k) => k !== 'deflazacort' && k !== 'triamcinolone').map((k) => {
              const eq = fromPrednisoneEquivalent(k, pred);
              const phys = STEROIDS[k].physiologic;
              return (
                <div key={k} className="grid grid-cols-[8.5rem_minmax(0,1fr)_4.5rem] items-center gap-2 text-sm">
                  <span className={cx('truncate', k === drug ? 'font-bold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300')}>{STEROIDS[k].label}</span>
                  <span className="relative h-2.5 rounded-full bg-slate-100 dark:bg-slate-800">
                    <span className={cx('absolute inset-y-0 left-0 rounded-full', pred > 5 ? 'bg-amber-500' : 'bg-emerald-500')} style={{ width: `${Math.min(100, (pred / maxPred) * 100)}%` }} />
                  </span>
                  <span className="text-right font-semibold tabular-nums">{fmt(eq, eq < 1 ? 2 : 1)} mg</span>
                  {phys && k === drug && (
                    <span className="col-span-3 -mt-1 text-xs text-slate-500">
                      Physiologic replacement range: {phys[0]}–{phys[1]} mg/day
                    </span>
                  )}
                </div>
              );
            })}
            <p className="pt-2 text-xs text-slate-500 dark:text-slate-400">Anti-inflammatory equivalence (ESE/ES 2024 Table 1): hydrocortisone 20 = prednisone 5 = methylprednisolone 4 = dexamethasone 0.5 mg. Dexamethasone conversions are the least reliable (potency 30–60×, effect 36–72 h).</p>
          </div>
        )}
      </Card>
      <div className="space-y-4">
        {exposure && (
          <ResultBox tone={exposure.risk === 'likely' ? 'danger' : exposure.risk === 'possible' ? 'warn' : 'ok'} title={`Prednisone-equivalent ${fmt(exposure.prednisoneEq, 1)} mg/day · HPA suppression ${exposure.risk}`}>
            <BulletList items={exposure.advice} />
          </ResultBox>
        )}
        <Card title="Taper toward physiologic dose (ESE/ES 2024, Table 4)">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-500 uppercase">
                <tr>
                  <th className="py-1 pr-3">Current prednisone</th>
                  <th className="py-1 pr-3">Decrease by</th>
                  <th className="py-1">Every</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800">
                {[
                  ['> 40 mg', '5–10 mg', '1 week'],
                  ['20–40 mg', '5 mg', '1 week'],
                  ['10–20 mg', '2.5 mg', '1–4 weeks'],
                  ['5–10 mg', '1 mg', '1–4 weeks'],
                  ['5 mg', '1 mg if well / test negative', '4 weeks'],
                ].map(([a, b, c]) => (
                  <tr key={a} className={pred != null && ((a === '> 40 mg' && pred > 40) || (a === '20–40 mg' && pred > 20 && pred <= 40) || (a === '10–20 mg' && pred > 10 && pred <= 20) || (a === '5–10 mg' && pred > 5 && pred <= 10) || (a === '5 mg' && pred <= 5)) ? 'bg-brand-50 font-semibold dark:bg-brand-950/40' : ''}>
                    <td className="py-1.5 pr-3">{a}</td>
                    <td className="py-1.5 pr-3">{b}</td>
                    <td className="py-1.5">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Taper only when the underlying disease allows. Withdrawal symptoms during a supraphysiologic taper are not adrenal insufficiency — return to the last tolerated dose and slow down. <Cite ids={['giai2024']} /></p>
        </Card>
      </div>
    </div>
  );
}

export function RecoveryCortisolTool() {
  const [cortisol, setCortisol] = useState<number | null>(7.2);
  const r = cortisol == null ? null : interpretRecoveryCortisol(cortisol);
  return (
    <Card title="Has the HPA axis recovered? (on a physiologic dose)">
      <CortisolInput label="Morning cortisol (08:00–09:00, ≥ 24 h after last dose)" valueUgdl={cortisol} onChange={setCortisol} />
      <div className="relative mt-5 h-3 rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-400" role="img" aria-label="Cortisol bands: below 5 suppressed, 5 to 10 indeterminate, above 10 recovered">
        {cortisol != null && <span className="absolute -top-1.5 h-6 w-1.5 -translate-x-1/2 rounded-full bg-slate-900 dark:bg-white" style={{ left: `${Math.min(100, (cortisol / 20) * 100)}%` }} />}
      </div>
      <div className="mt-1 flex justify-between text-[0.7rem] text-slate-500 tabular-nums">
        <span>0</span>
        <span style={{ marginLeft: '15%' }}>5 µg/dL (150 nmol/L)</span>
        <span>10 µg/dL (300 nmol/L)</span>
        <span>20</span>
      </div>
      {r && (
        <div className="mt-4">
          <ResultBox tone={r.band === 'recovered' ? 'ok' : r.band === 'indeterminate' ? 'warn' : 'danger'} title={r.band === 'recovered' ? 'Recovered' : r.band === 'indeterminate' ? 'Indeterminate' : 'Still suppressed'}>
            <p>{r.action}</p>
            <p className="text-xs">Treat the value as a continuum. Routine dynamic testing is not needed (R2.8). <Cite ids={['giai2024']} /></p>
          </ResultBox>
        </div>
      )}
    </Card>
  );
}

const INCIDENTALOMA_ZONES: Record<string, Zone> = {
  benign: { label: 'Benign — stop imaging', fill: 'rgba(16,185,129,0.3)' },
  indeterminate: { label: 'Indeterminate — MDT', fill: 'rgba(245,158,11,0.3)' },
  high: { label: 'High risk — surgery usual', fill: 'rgba(244,63,94,0.32)' },
};

export function IncidentalomaTool() {
  const [hu, setHu] = useState<number | null>(28);
  const [size, setSize] = useState<number | null>(4.6);
  const [homog, setHomog] = useState(false);
  const classify = useCallback((x: number, y: number) => triageIncidentaloma({ unenhancedHu: y, sizeCm: x, homogeneous: homog }).risk, [homog]);
  const r = size == null ? null : triageIncidentaloma({ unenhancedHu: hu, sizeCm: size, homogeneous: homog });
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="card">
        <h3 className="mb-2 text-base font-semibold text-slate-900 dark:text-white">Question 1 — is it malignant? (unenhanced CT)</h3>
        <LabMap
          title="Size versus unenhanced CT density"
          xLabel="Largest diameter (cm)"
          yLabel="Unenhanced density (HU)"
          xDomain={[0.5, 10]}
          yDomain={[-20, 60]}
          xTicks={[1, 2, 3, 4, 6, 8, 10]}
          yTicks={[-10, 0, 10, 20, 30, 40, 50]}
          classify={classify}
          zones={INCIDENTALOMA_ZONES}
          point={{ x: size ?? 3, y: hu ?? 30 }}
          onChange={(x, y) => {
            setSize(Math.round(x * 10) / 10);
            setHu(Math.round(y));
          }}
          refLines={{ x: [4], y: [10, 20] }}
        />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumberField label="Unenhanced density" value={hu} onChange={setHu} unit="HU" />
          <NumberField label="Largest diameter" value={size} onChange={setSize} unit="cm" step={0.1} />
          <div className="col-span-2">
            <Toggle label="Homogeneous" hint="toggle to see the map change" checked={homog} onChange={setHomog} />
          </div>
        </div>
      </div>
      <div className="space-y-4">
        {r && (
          <ResultBox tone={r.risk === 'benign' ? 'ok' : r.risk === 'high' ? 'danger' : 'warn'} title={r.risk === 'benign' ? 'Benign' : r.risk === 'high' ? 'High malignancy risk' : 'Indeterminate'}>
            <p>{r.imaging}</p>
          </ResultBox>
        )}
        <Card title="Question 2 — is it functioning? (everyone)">
          <BulletList
            items={[
              <>
                <strong>1-mg overnight dexamethasone test</strong>: cortisol ≤ 1.8 µg/dL (50 nmol/L) excludes autonomous secretion; &gt; 1.8 without overt Cushing features = mild autonomous cortisol secretion (MACS).
              </>,
              <>
                <strong>Plasma or urine metanephrines</strong>.
              </>,
              <>
                <strong>Aldosterone + renin</strong> if hypertension or hypokalaemia.
              </>,
              <>
                <strong>Sex hormones / steroid precursors</strong> if imaging or clinical features suggest adrenocortical carcinoma.
              </>,
              <>
                <strong>MACS</strong>: screen for hypertension, type 2 diabetes, dyslipidaemia and osteoporosis; consider adrenalectomy individually when comorbidities are present.
              </>,
            ]}
          />
          <div className="mt-3">
            <Cite ids={['fassnacht2023']} />
          </div>
        </Card>
      </div>
    </div>
  );
}
