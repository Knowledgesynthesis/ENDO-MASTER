import { useState } from 'react';
import { ModuleShell, Section } from '../../components/module/ModuleShell';
import { CompareTable, KeyNumbers, Steps } from '../../components/module/content';
import { BulletList, Callout, Card, Cite, cx } from '../../components/ui/primitives';
import { AcuteHypocalcemiaTool, CaCrTool, CaPthMapTool, CorrectedCaTool, PhptTool } from '../../components/tools/CalciumTools';
import { DecisionTree } from '../../components/viz/DecisionTree';
import { TherapyTimeline } from '../../components/viz/charts';
import { HYPERCALCEMIA_TREE } from '../../data/trees';

/* ------------------------------------------------------------------ */
/* The calcium-sensing curve: how the parathyroid sets calcium          */
/* ------------------------------------------------------------------ */

interface Curve {
  id: string;
  name: string;
  /** Calcium (mg/dL) at the curve midpoint, PTH floor and ceiling (pg/mL). */
  set: number;
  min: number;
  max: number;
  /** Typical steady-state calcium. */
  ca: number;
  phosphate: string;
  urineCa: string;
  calcitriol: string;
  text: string;
}

const CURVES: Curve[] = [
  { id: 'normal', name: 'Healthy', set: 9.3, min: 6, max: 90, ca: 9.4, phosphate: 'Normal', urineCa: 'Normal', calcitriol: 'Normal', text: 'The calcium-sensing receptor (CaSR) sets a steep curve: a small fall in calcium releases a lot of PTH. PTH raises calcium through bone, the kidney (calcium kept, phosphate lost) and calcitriol (gut absorption).' },
  { id: 'phpt', name: 'Primary hyperparathyroidism', set: 10.7, min: 30, max: 150, ca: 11, phosphate: 'Low–normal', urineCa: 'Normal or high', calcitriol: 'High–normal', text: 'An adenoma resets the curve to the right and cannot switch off fully: calcium settles high while PTH stays high or “normal” — inappropriate for the calcium. Slide calcium up: PTH barely falls.' },
  { id: 'fhh', name: 'FHH', set: 10.6, min: 6, max: 90, ca: 10.8, phosphate: 'Normal', urineCa: 'Low (Ca/Cr clearance < 0.01)', calcitriol: 'Normal', text: 'Inactivating CASR variants shift the set point right in the parathyroid and the kidney: calcium sits high, PTH normal, and the kidney retains calcium avidly. Benign — surgery does not help.' },
  { id: 'malignancy', name: 'PTHrP (malignancy)', set: 9.3, min: 6, max: 90, ca: 13, phosphate: 'Low', urineCa: 'High', calcitriol: 'Low–normal', text: 'The gland is normal and correctly switched off: PTH is suppressed. The calcium comes from elsewhere — PTHrP, calcitriol, bone metastases or vitamin D.' },
  { id: 'hypopara', name: 'Hypoparathyroidism', set: 9.3, min: 1, max: 6, ca: 7.4, phosphate: 'High', urineCa: 'High for the serum level', calcitriol: 'Low', text: 'No PTH reserve: calcium falls, phosphate rises, and the kidney wastes calcium because PTH is not there to reabsorb it — the reason treatment targets low-normal calcium.' },
  { id: 'adh', name: 'ADH1 (CASR gain of function)', set: 7.6, min: 3, max: 90, ca: 7.8, phosphate: 'High–normal', urineCa: 'High', calcitriol: 'Low–normal', text: 'Activating CASR variants shift the set point left: low calcium with inappropriately low-normal PTH and hypercalciuria. Raising calcium with calcitriol worsens nephrocalcinosis.' },
];

const pthAt = (c: Curve, ca: number) => c.min + (c.max - c.min) / (1 + Math.exp((ca - c.set) / 0.25));

function CasrCurve() {
  const [id, setId] = useState('phpt');
  const c = CURVES.find((x) => x.id === id)!;
  const [ca, setCa] = useState(c.ca);
  const W = 560;
  const H = 300;
  const pad = { l: 44, r: 14, t: 12, b: 36 };
  const x = (v: number) => pad.l + ((v - 6) / 8) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - Math.min(v, 160) / 160) * (H - pad.t - pad.b);
  const path = (cv: Curve) =>
    Array.from({ length: 81 }, (_, i) => 6 + i * 0.1)
      .map((v, i) => `${i ? 'L' : 'M'}${x(v).toFixed(1)},${y(pthAt(cv, v)).toFixed(1)}`)
      .join(' ');
  const pth = pthAt(c, ca);
  const normal = CURVES[0];
  return (
    <div className="card">
      <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Condition">
        {CURVES.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === id}
            onClick={() => {
              setId(s.id);
              setCa(s.ca);
            }}
            className={cx('rounded-full border px-3 py-1 text-xs font-semibold transition-colors', s.id === id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:text-slate-200')}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-white dark:bg-slate-950" role="img" aria-label={`${c.name}: at calcium ${ca.toFixed(1)} mg/dL, PTH is about ${Math.round(pth)} pg/mL`}>
            <rect x={x(8.5)} y={pad.t} width={x(10.2) - x(8.5)} height={H - pad.t - pad.b} className="fill-emerald-500/10" />
            <rect x={pad.l} y={y(65)} width={W - pad.l - pad.r} height={y(15) - y(65)} className="fill-sky-500/10" />
            <text x={x(9.35)} y={pad.t + 12} textAnchor="middle" className="fill-emerald-700 text-[10px] font-semibold dark:fill-emerald-300">
              normal Ca
            </text>
            <text x={W - pad.r - 4} y={y(65) + 12} textAnchor="end" className="fill-sky-700 text-[10px] font-semibold dark:fill-sky-300">
              normal PTH
            </text>
            {id !== 'normal' && <path d={path(normal)} fill="none" strokeWidth={2} strokeDasharray="5 4" className="stroke-slate-400" />}
            <path d={path(c)} fill="none" strokeWidth={3.5} className="stroke-brand-600 transition-all dark:stroke-brand-400" />
            <line x1={x(ca)} x2={x(ca)} y1={pad.t} y2={H - pad.b} className="stroke-slate-900/30 dark:stroke-white/30" />
            <circle cx={x(ca)} cy={y(pth)} r={7} className="fill-rose-600 stroke-white" strokeWidth={2} />
            {[6, 7, 8, 9, 10, 11, 12, 13, 14].map((t) => (
              <text key={t} x={x(t)} y={H - pad.b + 16} textAnchor="middle" className="fill-slate-500 text-[11px]">
                {t}
              </text>
            ))}
            {[0, 40, 80, 120, 160].map((t) => (
              <text key={t} x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="fill-slate-500 text-[11px]">
                {t}
              </text>
            ))}
            <text x={(pad.l + W - pad.r) / 2} y={H - 4} textAnchor="middle" className="fill-slate-600 text-[12px] font-semibold dark:fill-slate-300">
              Serum calcium (mg/dL)
            </text>
            <text x={12} y={(pad.t + H - pad.b) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(pad.t + H - pad.b) / 2})`} className="fill-slate-600 text-[12px] font-semibold dark:fill-slate-300">
              PTH (pg/mL)
            </text>
          </svg>
          <label htmlFor="ca-slider" className="label mt-3">
            Move calcium: {ca.toFixed(1)} mg/dL → PTH ≈ {Math.round(pth)} pg/mL
          </label>
          <input id="ca-slider" type="range" min={6} max={14} step={0.1} value={ca} onChange={(e) => setCa(Number(e.target.value))} className="w-full accent-brand-600" />
        </div>
        <div className="space-y-3" aria-live="polite">
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{c.text}</p>
          <dl className="grid grid-cols-3 gap-2 text-center text-xs">
            {[
              ['Phosphate', c.phosphate],
              ['Urine calcium', c.urineCa],
              ['1,25-(OH)₂D', c.calcitriol],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800/60">
                <dt className="font-semibold text-slate-500">{k}</dt>
                <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-slate-500">Schematic curves; dashed line = healthy gland.</p>
        </div>
      </div>
    </div>
  );
}

export default function Calcium() {
  return (
    <ModuleShell id="calcium">
      <Section id="regulation" lead="Every calcium disorder is a story about the calcium-sensing curve: who moved it, and whether PTH is appropriate for the calcium. Switch conditions and slide the calcium.">
        <CasrCurve />
      </Section>

      <Section id="map" lead="Plot any calcium–PTH pair. The zones come from the same rules as the interpretation.">
        <CaPthMapTool />
      </Section>

      <Section id="hypercalcemia" lead="Primary hyperparathyroidism and malignancy cause about 90% of hypercalcaemia. PTH separates them in one step.">
        <DecisionTree tree={HYPERCALCEMIA_TREE} />
        <div className="grid gap-5 lg:grid-cols-2">
          <CaCrTool />
          <div className="space-y-4">
            <Callout kind="pearl" title="Confirm the calcium first" refs={['kenny2021']}>
              Repeat it; measure ionised calcium if albumin is abnormal or the patient is critically ill. A tourniquet-heavy draw or dehydration can produce a one-off high value.
            </Callout>
            <Callout kind="pitfall" title="Before calling it FHH or PHPT">
              Replete vitamin D and stop thiazides and lithium where possible: vitamin D deficiency lowers urine calcium (mimicking FHH); thiazides lower urine calcium and lithium shifts the set point.
            </Callout>
          </div>
        </div>
      </Section>

      <Section id="severe" lead="Fast drugs bridge slow drugs: saline and calcitonin act in hours, antiresorptives in days. Start both on day 1.">
        <KeyNumbers
          items={[
            { value: '< 12', label: 'mg/dL mild — usually no urgent therapy' },
            { value: '12–14', label: 'mg/dL moderate — treat if symptomatic or rising', tone: 'warn' },
            { value: '> 14', label: 'mg/dL severe — treat now regardless of symptoms', tone: 'danger' },
            { value: '2–4 days', label: 'until bisphosphonates lower calcium', tone: 'info' },
          ]}
        />
        <TherapyTimeline
          caption="When each treatment works (hypercalcaemia)"
          bars={[
            { name: 'IV saline', detail: 'restores volume and calciuresis', onset: 1, peak: 12, end: 48, tone: 'sky' },
            { name: 'Calcitonin', detail: '4 IU/kg SC/IM every 12 h', onset: 4, peak: 12, end: 48, tone: 'amber' },
            { name: 'Zoledronic acid', detail: '4 mg IV over ≥ 15 min', onset: 48, peak: 120, end: 672, tone: 'brand' },
            { name: 'Denosumab', detail: '120 mg SC; not renally cleared', onset: 72, peak: 240, end: 2016, tone: 'violet' },
            { name: 'Glucocorticoid', detail: 'calcitriol-mediated only', onset: 48, peak: 120, end: 672, tone: 'rose' },
          ]}
        />
        <Steps
          items={[
            { when: 'Hour 0', title: 'Isotonic saline', body: 'Restore volume and urine output; stop calcium, vitamin D, thiazides and lithium. Loop diuretics only for fluid overload after rehydration.', tone: 'danger' },
            { when: 'Hour 0 (severe)', title: 'Calcitonin', body: 'Lowers calcium within hours but tachyphylaxis appears by ~48 h — it buys time for the antiresorptive.' },
            { when: 'Day 1', title: 'Antiresorptive for all with malignancy', body: 'Denosumab (suggested over bisphosphonates; preferred in renal impairment, but more hypocalcaemia — check vitamin D) or zoledronic acid (adjust or avoid in significant renal impairment).', refs: ['elhajj2023'] },
            { when: 'By cause', title: 'Specific therapy', body: 'Calcitriol-mediated (granulomas, lymphoma): glucocorticoids. Parathyroid carcinoma: cinacalcet or an antiresorptive. Refractory to bisphosphonate: denosumab. Severe with renal failure: dialysis.' },
          ]}
        />
      </Section>

      <Section id="phpt" lead="Surgery is the only cure. The 2022 workshop criteria tell you when it is clearly indicated in asymptomatic patients; symptoms always are.">
        <PhptTool />
        <div className="grid gap-4 md:grid-cols-2">
          <Card title="Work-up once PHPT is confirmed">
            <BulletList
              className="text-sm text-slate-700 dark:text-slate-300"
              items={[
                '25-OH vitamin D (replete to ≥ 20–30 ng/mL — it does not worsen calcium)',
                'eGFR and 24-h urine calcium (also screens for FHH)',
                'DXA at spine, hip and distal ⅓ radius (cortical bone suffers most); vertebral imaging',
                'Renal imaging for stones or nephrocalcinosis',
                'Localisation (ultrasound, sestamibi, 4D-CT, choline PET) only once surgery is planned',
              ]}
            />
          </Card>
          <Card title="If surgery is not done">
            <BulletList
              className="text-sm text-slate-700 dark:text-slate-300"
              items={[
                'Calcium and eGFR yearly; DXA every 1–2 years',
                'Cinacalcet lowers calcium (not bone loss); bisphosphonate or denosumab protects bone',
                'Hydration; avoid thiazides and lithium if possible',
                'Normocalcaemic PHPT: exclude vitamin D deficiency, CKD, malabsorption, thiazides; no surgical criteria exist',
              ]}
            />
            <div className="mt-2">
              <Cite ids={['bilezikian2022']} />
            </div>
          </Card>
        </div>
      </Section>

      <Section id="hypocalcemia" lead="Symptomatic or severe hypocalcaemia is an IV-calcium emergency; the cause (usually low PTH, low magnesium or low vitamin D) decides what follows.">
        <div className="grid gap-5 lg:grid-cols-2">
          <AcuteHypocalcemiaTool />
          <div className="space-y-4">
            <CorrectedCaTool />
            <CompareTable
              caption="PTH sorts the causes"
              quizzable={false}
              columns={['PTH low or inappropriately normal', 'PTH high']}
              rows={[
                { label: 'Causes', cells: ['Neck surgery (most common), autoimmune, low magnesium, infiltration, CASR activation', 'Vitamin D deficiency, CKD, pancreatitis, hungry bones, antiresorptives, sepsis'] },
                { label: 'Phosphate', cells: ['High', 'Low (vitamin D) or high (CKD)'] },
              ]}
            />
          </div>
        </div>
        <Callout kind="pearl" title="After thyroidectomy" refs={['khan2022']}>
          A PTH &gt; 10 pg/mL 12–24 h after surgery virtually excludes permanent hypoparathyroidism. Hypoparathyroidism is called permanent when it persists beyond 12 months.
        </Callout>
      </Section>

      <Section id="hypopara" lead="Without PTH the kidney wastes calcium. Treat to low-normal calcium, protect the kidneys, and consider PTH replacement when conventional therapy fails.">
        <KeyNumbers
          items={[
            { value: 'Low-normal', label: 'serum calcium, free of symptoms' },
            { value: 'Normal', label: '24-h urine calcium, phosphate and magnesium' },
            { value: '< 55', label: 'calcium × phosphate (mg²/dL²)', tone: 'warn' },
            { value: '> 12 months', label: 'defines permanent post-surgical disease' },
          ]}
        />
        <Steps
          items={[
            { when: 'First-line', title: 'Calcium + active vitamin D', body: 'Calcium carbonate or citrate with meals, calcitriol or alfacalcidol; magnesium if low; 25-OH vitamin D repleted.' },
            { when: 'Hypercalciuria', title: 'Thiazide + low-salt diet', body: 'Reduces urine calcium and protects the kidney.' },
            { when: 'Unsatisfactory control', title: 'PTH replacement', body: 'Palopegteriparatide (TransCon PTH) normalised calcium in most patients and allowed most to stop active vitamin D and therapeutic calcium in the PaTHway trial.', refs: ['pathway2023', 'khan2022'] },
            { when: 'Long term', title: 'Monitor', body: 'Calcium, phosphate, magnesium and creatinine every few months once stable; 24-h urine calcium and renal imaging periodically for stones and nephrocalcinosis.' },
          ]}
        />
      </Section>

      <Section id="pitfalls">
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ['Calling a normal PTH reassuring', 'With high calcium, a “normal” PTH is inappropriate — still PTH-mediated.'],
            ['Operating on FHH', 'Low urine calcium + family history → genetics, not surgery.'],
            ['Trusting corrected calcium', 'It misclassifies often; measure ionised calcium.'],
            ['Calcitonin alone', 'Tachyphylaxis within ~48 h — always add an antiresorptive.'],
            ['Giving vitamin D in sarcoidosis', 'Granulomas make calcitriol: vitamin D and sunlight worsen it; glucocorticoids treat it.'],
            ['Chasing calcium without magnesium', 'Low magnesium blocks PTH release and action.'],
            ['Pushing calcium to mid-normal in hypoparathyroidism', 'Hypercalciuria → nephrocalcinosis and CKD.'],
            ['Denosumab without vitamin D', 'Severe hypocalcaemia, especially in CKD.'],
          ].map(([t, b]) => (
            <Callout key={t} kind="pitfall" title={t}>
              {b}
            </Callout>
          ))}
        </div>
      </Section>
    </ModuleShell>
  );
}
