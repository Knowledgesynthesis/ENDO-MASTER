import { useMemo, useState } from 'react';
import { Check, HelpCircle, X } from 'lucide-react';
import { classifyCrisis, DIAGNOSIS_LABEL, dkaResolved, initialPlan, potassiumAction, transitionTdd, type CrisisInput, type MentalStatus, type UrineKetones } from '../../lib/clinical/dka';
import { anionGap } from '../../lib/clinical/acidbase';
import { BulletList, Card, Cite, cx, fmt, NumberField, ResultBox, Segmented, Stat, Toggle, type Tone } from '../ui/primitives';
import { VerticalScale } from '../viz/charts';
import { Steps } from '../module/content';

interface CrisisForm {
  glucose: number | null;
  glucoseUnit: 'mgdl' | 'mmol';
  knownDiabetes: boolean;
  bohb: number | null;
  urine: UrineKetones | 'na';
  ph: number | null;
  hco3: number | null;
  na: number | null;
  cl: number | null;
  bun: number | null;
  k: number | null;
  weight: number | null;
  mental: MentalStatus;
  fluidCaution: boolean;
}

const PRESETS: { name: string; form: Partial<CrisisForm> }[] = [
  { name: 'Classic DKA', form: { glucose: 480, knownDiabetes: true, bohb: 5.8, urine: 'na', ph: 7.12, hco3: 9, na: 131, cl: 96, bun: 30, k: 5.4, weight: 70, mental: 'drowsy', fluidCaution: false } },
  { name: 'Euglycaemic DKA', form: { glucose: 172, knownDiabetes: true, bohb: 4.6, urine: 'na', ph: 7.21, hco3: 11, na: 138, cl: 104, bun: 18, k: 4.3, weight: 88, mental: 'alert', fluidCaution: false } },
  { name: 'HHS', form: { glucose: 1050, knownDiabetes: true, bohb: 0.9, urine: 'na', ph: 7.36, hco3: 22, na: 149, cl: 112, bun: 72, k: 4.6, weight: 64, mental: 'drowsy', fluidCaution: true } },
  { name: 'Mixed DKA/HHS', form: { glucose: 820, knownDiabetes: true, bohb: 4.1, urine: 'na', ph: 7.22, hco3: 14, na: 142, cl: 102, bun: 55, k: 5.1, weight: 82, mental: 'drowsy', fluidCaution: false } },
  { name: 'K⁺ 3.1 on arrival', form: { glucose: 390, knownDiabetes: true, bohb: 4.9, urine: 'na', ph: 7.18, hco3: 11, na: 134, cl: 99, bun: 24, k: 3.1, weight: 60, mental: 'alert', fluidCaution: false } },
];

const DEFAULT: CrisisForm = { ...(PRESETS[0].form as Omit<CrisisForm, 'glucoseUnit'>), glucoseUnit: 'mgdl' };

const DX_TONE: Record<string, Tone> = {
  dka: 'danger',
  'euglycemic-dka': 'danger',
  mixed: 'danger',
  hhs: 'danger',
  'ketoacidosis-without-d': 'warn',
  'no-crisis': 'ok',
  incomplete: 'info',
};

function Criterion({ label, met, detail }: { label: string; met: boolean | null; detail: string }) {
  return (
    <div className={cx('flex items-center gap-2 rounded-xl border px-3 py-2', met === true ? 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40' : met === false ? 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50' : 'border-dashed border-slate-300 dark:border-slate-700')}>
      <span className={cx('flex h-7 w-7 items-center justify-center rounded-lg text-sm font-black', met === true ? 'bg-rose-600 text-white' : met === false ? 'bg-slate-300 text-slate-700 dark:bg-slate-700 dark:text-slate-200' : 'bg-slate-100 text-slate-400 dark:bg-slate-800')}>{label}</span>
      <span className="text-xs leading-tight text-slate-700 dark:text-slate-300">
        {met === true ? <Check className="mr-1 inline h-3 w-3" aria-label="met" /> : met === false ? <X className="mr-1 inline h-3 w-3" aria-label="not met" /> : <HelpCircle className="mr-1 inline h-3 w-3" aria-label="unknown" />}
        {detail}
      </span>
    </div>
  );
}

export function CrisisTool() {
  const [f, setF] = useState<CrisisForm>(DEFAULT);
  const set = <K extends keyof CrisisForm>(k: K, v: CrisisForm[K]) => setF((p) => ({ ...p, [k]: v }));
  const glucoseMgdl = f.glucose == null ? null : f.glucoseUnit === 'mmol' ? f.glucose * 18 : f.glucose;

  const result = useMemo(() => {
    if (glucoseMgdl == null || f.na == null) return null;
    const input: CrisisInput = {
      glucose: glucoseMgdl,
      knownDiabetes: f.knownDiabetes,
      bohb: f.bohb,
      urineKetones: f.urine === 'na' ? null : f.urine,
      ph: f.ph,
      hco3: f.hco3,
      na: f.na,
      bun: f.bun,
      mental: f.mental,
    };
    return classifyCrisis(input);
  }, [glucoseMgdl, f]);

  const plan = useMemo(() => {
    if (!result || f.k == null || f.weight == null || glucoseMgdl == null) return [];
    return initialPlan({ diagnosis: result.diagnosis, severity: result.severity, weightKg: f.weight, k: f.k, glucose: glucoseMgdl, ph: f.ph, fluidCaution: f.fluidCaution });
  }, [result, f, glucoseMgdl]);

  const ag = f.na != null && f.cl != null && f.hco3 != null ? anionGap(f.na, f.cl, f.hco3) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 uppercase">Load a patient:</span>
        {PRESETS.map((p) => (
          <button key={p.name} type="button" className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold hover:border-brand-500 hover:text-brand-700 dark:border-slate-700 dark:hover:text-brand-300" onClick={() => setF((prev) => ({ ...prev, ...p.form, glucoseUnit: 'mgdl' }))}>
            {p.name}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card title="Patient data">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 flex flex-wrap items-end gap-3">
              <div className="min-w-[10rem] flex-1">
                <NumberField label="Glucose" value={f.glucose} onChange={(v) => set('glucose', v)} unit={f.glucoseUnit === 'mgdl' ? 'mg/dL' : 'mmol/L'} />
              </div>
              <Segmented
                size="sm"
                value={f.glucoseUnit}
                onChange={(u) => setF((p) => ({ ...p, glucoseUnit: u, glucose: p.glucose == null ? null : u === 'mmol' ? Math.round((p.glucose / 18) * 10) / 10 : Math.round(p.glucose * 18) }))}
                options={[
                  { value: 'mgdl', label: 'mg/dL' },
                  { value: 'mmol', label: 'mmol/L' },
                ]}
              />
            </div>
            <div className="col-span-2">
              <Toggle label="Known diabetes" hint="Satisfies the “D” criterion at any glucose (2024)" checked={f.knownDiabetes} onChange={(v) => set('knownDiabetes', v)} />
            </div>
            <NumberField label="β-hydroxybutyrate" value={f.bohb} onChange={(v) => set('bohb', v)} unit="mmol/L" hint="Preferred over urine ketones" />
            <div>
              <label className="label" htmlFor="urine-ketones">
                Urine ketones
              </label>
              <select id="urine-ketones" className="input" value={f.urine} onChange={(e) => set('urine', e.target.value as CrisisForm['urine'])}>
                <option value="na">not used</option>
                <option value="neg">negative</option>
                <option value="trace">trace</option>
                <option value="1+">1+</option>
                <option value="2+">2+</option>
                <option value="3+">3+</option>
              </select>
            </div>
            <NumberField label="Venous pH" value={f.ph} onChange={(v) => set('ph', v)} step={0.01} />
            <NumberField label="Bicarbonate" value={f.hco3} onChange={(v) => set('hco3', v)} unit="mmol/L" />
            <NumberField label="Sodium" value={f.na} onChange={(v) => set('na', v)} unit="mmol/L" />
            <NumberField label="Chloride" value={f.cl} onChange={(v) => set('cl', v)} unit="mmol/L" hint="optional (anion gap)" />
            <NumberField label="BUN" value={f.bun} onChange={(v) => set('bun', v)} unit="mg/dL" hint="optional (total osm)" />
            <NumberField label="Potassium" value={f.k} onChange={(v) => set('k', v)} unit="mmol/L" />
            <NumberField label="Weight" value={f.weight} onChange={(v) => set('weight', v)} unit="kg" />
            <div className="col-span-2">
              <Segmented
                label="Mental status"
                value={f.mental}
                onChange={(v) => set('mental', v)}
                options={[
                  { value: 'alert', label: 'Alert' },
                  { value: 'drowsy', label: 'Drowsy' },
                  { value: 'stupor', label: 'Stupor/coma' },
                ]}
              />
            </div>
            <div className="col-span-2">
              <Toggle label="Fluid-overload risk" hint="Older/frail, heart failure, ESKD, pregnancy" checked={f.fluidCaution} onChange={(v) => set('fluidCaution', v)} />
            </div>
          </div>
        </Card>
        <div className="space-y-4">
          {result ? (
            <>
              <ResultBox tone={DX_TONE[result.diagnosis]} title={DIAGNOSIS_LABEL[result.diagnosis]}>
                {result.severity && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex overflow-hidden rounded-lg border border-slate-300 text-xs font-bold dark:border-slate-700">
                      {(['mild', 'moderate', 'severe'] as const).map((s) => (
                        <span key={s} className={cx('px-2.5 py-1 capitalize', result.severity === s ? (s === 'severe' ? 'bg-rose-600 text-white' : s === 'moderate' ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white') : 'text-slate-400')}>
                          {s}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs">driven by {result.severityDrivers.join(', ')}</span>
                  </div>
                )}
                {result.levelOfCare !== '—' && (
                  <p>
                    <span className="font-semibold">Level of care:</span> {result.levelOfCare}
                  </p>
                )}
                {result.diagnosis === 'ketoacidosis-without-d' && <p>Ketoacidosis with glucose &lt; 200 mg/dL and no known diabetes: think alcoholic or starvation ketoacidosis — treat with dextrose, thiamine and fluids rather than an insulin infusion.</p>}
                {result.diagnosis === 'incomplete' && <p>Need: {result.missing.join(', ')}.</p>}
                {result.diagnosis === 'euglycemic-dka' && <p>Glucose &lt; 200 mg/dL does not exclude DKA — classically with SGLT2 inhibitors, pregnancy, starvation or reduced insulin doses.</p>}
              </ResultBox>
              <div className="grid grid-cols-3 gap-2">
                <Criterion label="D" met={result.d} detail="Glucose ≥ 200 mg/dL or known diabetes" />
                <Criterion label="K" met={result.k} detail="β-OHB ≥ 3.0 mmol/L or urine ≥ 2+" />
                <Criterion label="A" met={result.a} detail="pH < 7.3 and/or HCO₃ < 18" />
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Stat label="Effective osm" value={fmt(result.effectiveOsm, 0)} unit="mOsm/kg" tone={result.effectiveOsm > 300 ? 'warn' : 'neutral'} />
                <Stat label="Total osm" value={fmt(result.totalOsm, 0)} unit="mOsm/kg" tone={result.totalOsm != null && result.totalOsm > 320 ? 'warn' : 'neutral'} />
                <Stat label="Corrected Na⁺" value={fmt(result.correctedNa, 0)} unit="mmol/L" tone={result.correctedNa > 145 ? 'warn' : 'neutral'} />
                <Stat label="Anion gap" value={fmt(ag, 0)} unit="mmol/L" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Effective osmolality = 2 × Na + glucose/18. Corrected Na adds 1.6 mmol/L per 100 mg/dL glucose above 100. <Cite ids={['dka2024']} />
              </p>
            </>
          ) : (
            <ResultBox tone="info" title="Enter glucose and sodium to start" />
          )}
        </div>
      </div>
      {plan.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-bold tracking-wide text-slate-500 uppercase">Initial orders for this patient</h4>
          <Steps items={plan.map((s) => ({ title: s.title, body: s.detail, tone: s.urgent ? 'danger' : undefined }))} />
        </div>
      )}
    </div>
  );
}

export function PotassiumTool() {
  const [k, setK] = useState<number | null>(3.3);
  const a = k == null ? null : potassiumAction(k);
  return (
    <div className="grid gap-5 md:grid-cols-[auto_minmax(0,1fr)]">
      <VerticalScale
        min={2}
        max={7}
        unit="mmol/L"
        ticks={[2, 3, 3.5, 4, 5, 6, 7]}
        marker={k}
        markerLabel={k != null ? `${k}` : undefined}
        bands={[
          { from: 2, to: 3.5, label: 'Hold insulin · K⁺ 10 mmol/h', className: 'bg-rose-400/70' },
          { from: 3.5, to: 5, label: 'Insulin + 20–30 mmol K⁺/L', className: 'bg-emerald-400/70' },
          { from: 5, to: 7, label: 'Insulin, no K⁺ yet', className: 'bg-amber-300/70' },
        ]}
      />
      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="k-slider">
            Serum potassium: <span className="text-slate-900 tabular-nums dark:text-white">{k ?? '—'} mmol/L</span>
          </label>
          <input id="k-slider" type="range" min={2} max={7} step={0.1} value={k ?? 4} onChange={(e) => setK(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
        {a && (
          <ResultBox tone={a.zone === 'hold-insulin' ? 'danger' : a.zone === 'replace' ? 'ok' : 'warn'} title={a.insulin}>
            <p>{a.potassium}</p>
            <p className="text-xs">{a.monitoring}</p>
          </ResultBox>
        )}
        <BulletList
          items={[
            'Total-body K⁺ is depleted by 3–6 mmol/kg even when serum K⁺ is high: acidosis and insulin lack shift K⁺ out of cells.',
            'Insulin, fluids and correction of acidosis drive K⁺ back in — expect a 1–2 mmol/L fall.',
            'Hypokalaemia (< 3.5) develops in ~55% of treated DKA; K⁺ ≤ 2.5 mmol/L is linked to higher in-hospital mortality (adjusted OR 4.9).',
          ]}
        />
        <Cite ids={['dka2024']} />
      </div>
    </div>
  );
}

export function ResolutionTool() {
  const [bohb, setBohb] = useState<number | null>(0.8);
  const [ph, setPh] = useState<number | null>(7.31);
  const [hco3, setHco3] = useState<number | null>(17);
  const [glucose, setGlucose] = useState<number | null>(185);
  const [weight, setWeight] = useState<number | null>(70);
  const [risk, setRisk] = useState(false);
  const r = dkaResolved({ bohb, ph, hco3, glucose });
  const tdd = weight != null ? transitionTdd(weight, risk) : null;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Is DKA resolved?">
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="β-hydroxybutyrate" value={bohb} onChange={setBohb} unit="mmol/L" />
          <NumberField label="Venous pH" value={ph} onChange={setPh} step={0.01} />
          <NumberField label="Bicarbonate" value={hco3} onChange={setHco3} unit="mmol/L" />
          <NumberField label="Glucose" value={glucose} onChange={setGlucose} unit="mg/dL" />
        </div>
        <div className="mt-4">
          <ResultBox tone={r.resolved ? 'ok' : 'warn'} title={r.resolved ? 'Resolved — plan the SC transition' : 'Not resolved — keep IV insulin (with dextrose)'}>
            {r.reasons.length > 0 && <BulletList items={r.reasons} />}
            <p className="text-xs">Resolution = ketones &lt; 0.6 mmol/L and venous pH ≥ 7.3 or HCO₃ ≥ 18. Do not use the anion gap (saline causes hyperchloraemia) or urine ketones (acetoacetate rises as β-OHB clears).</p>
          </ResultBox>
        </div>
      </Card>
      <Card title="Transition to subcutaneous insulin">
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Weight" value={weight} onChange={setWeight} unit="kg" />
          <div className="flex items-end">
            <Toggle label="Hypoglycaemia risk" hint="CKD, frailty, poor intake" checked={risk} onChange={setRisk} />
          </div>
        </div>
        {tdd && (
          <div className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
            <p>
              Insulin-naive total daily dose: <strong className="tabular-nums">{tdd.low === tdd.high ? tdd.low : `${tdd.low}–${tdd.high}`} U/day</strong> ({risk ? '0.3' : '0.5–0.6'} U/kg), about half as basal and half as prandial.
            </p>
            <p>Already on insulin: restart the home regimen unless it caused the episode. Give basal SC insulin 1–2 h before stopping the infusion.</p>
            <Cite ids={['dka2024']} />
          </div>
        )}
      </Card>
    </div>
  );
}
