import { useState } from 'react';
import { ModuleShell, Section } from '../../components/module/ModuleShell';
import { CompareTable, KeyNumbers, Steps } from '../../components/module/content';
import { Callout, Card, Cite, ResultBox, cx } from '../../components/ui/primitives';
import { DecisionTree } from '../../components/viz/DecisionTree';
import { smoothPath } from '../../components/viz/charts';
import { CUSHING_TREE } from '../../data/trees';

/* ------------------------------------------------------------------ */
/* Which features discriminate? Tap to sort.                           */
/* ------------------------------------------------------------------ */

const FEATURES: { name: string; discriminating: boolean; note?: string }[] = [
  { name: 'Easy bruising', discriminating: true },
  { name: 'Obesity', discriminating: false },
  { name: 'Facial plethora', discriminating: true },
  { name: 'Hypertension', discriminating: false },
  { name: 'Proximal myopathy', discriminating: true },
  { name: 'Type 2 diabetes', discriminating: false },
  { name: 'Wide purple striae (> 1 cm)', discriminating: true },
  { name: 'Depression, fatigue', discriminating: false },
  { name: 'Child: weight ↑ with height velocity ↓', discriminating: true },
  { name: 'Hirsutism, irregular menses', discriminating: false },
  { name: 'Osteoporosis in a young adult', discriminating: true, note: 'unusual for age' },
  { name: 'Dorsocervical fat pad', discriminating: false },
];

function FeatureSorter() {
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const revealed = Object.keys(shown).length;
  return (
    <Card
      title="Which features raise the pre-test probability? Tap each to check."
      actions={
        revealed > 0 ? (
          <button type="button" className="btn-ghost !px-2 !py-1 text-xs" onClick={() => setShown({})}>
            Reset
          </button>
        ) : undefined
      }
    >
      <div className="flex flex-wrap gap-2">
        {FEATURES.map((f) => {
          const open = shown[f.name];
          return (
            <button
              key={f.name}
              type="button"
              aria-pressed={!!open}
              onClick={() => setShown((s) => ({ ...s, [f.name]: true }))}
              className={cx(
                'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
                !open && 'border-slate-300 text-slate-700 hover:border-brand-500 dark:border-slate-700 dark:text-slate-200',
                open && f.discriminating && 'border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200',
                open && !f.discriminating && 'border-slate-300 bg-slate-100 text-slate-500 line-through dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
              )}
            >
              {f.name}
              {open && <span className="ml-1 text-xs font-bold no-underline">{f.discriminating ? `· ${f.note ?? 'discriminating'}` : '· common'}</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
        Common features are common in everyone; test when discriminating features appear, when features are unusual for age, when several progress together, or when an adrenal incidentaloma is found. <Cite ids={['nieman2008']} />
      </p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Circadian rhythm: what each test detects (schematic)                */
/* ------------------------------------------------------------------ */

function CortisolRhythm() {
  const W = 640;
  const H = 220;
  const pad = { l: 16, r: 16, t: 20, b: 28 };
  // x = hours from 08:00 (0..24)
  const x = (h: number) => pad.l + (h / 24) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v) * (H - pad.t - pad.b);
  const normal: [number, number][] = [[0, 0.78], [3, 0.6], [6, 0.45], [9, 0.32], [12, 0.18], [15, 0.08], [17, 0.12], [20, 0.45], [22, 0.72], [24, 0.78]].map(([h, v]) => [x(h), y(v)]);
  const cushing: [number, number][] = [[0, 0.88], [3, 0.82], [6, 0.78], [9, 0.74], [12, 0.7], [15, 0.68], [17, 0.7], [20, 0.78], [22, 0.85], [24, 0.88]].map(([h, v]) => [x(h), y(v)]);
  const labels = ['08:00', '14:00', '20:00', '02:00', '08:00'];
  return (
    <figure className="card">
      <figcaption className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">The earliest loss is the midnight nadir (schematic)</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Normal cortisol falls to a nadir around midnight; in Cushing syndrome the curve is high and flat, so late-night cortisol is raised">
        <rect x={x(14.5)} y={pad.t} width={x(16.5) - x(14.5)} height={H - pad.t - pad.b} className="fill-brand-500/10" />
        <text x={x(15.5)} y={pad.t + 12} textAnchor="middle" className="fill-brand-700 text-[10px] font-semibold dark:fill-brand-300">
          23:00 saliva
        </text>
        <path d={smoothPath(normal)} fill="none" strokeWidth={3} className="stroke-emerald-500" />
        <path d={smoothPath(cushing)} fill="none" strokeWidth={3} className="stroke-rose-500" strokeDasharray="7 4" />
        <text x={x(9.5)} y={y(0.26)} className="fill-emerald-700 text-[11px] font-bold dark:fill-emerald-300">
          healthy
        </text>
        <text x={x(9.5)} y={y(0.77)} className="fill-rose-700 text-[11px] font-bold dark:fill-rose-300">
          Cushing: high and flat
        </text>
        {labels.map((l, i) => (
          <text key={i} x={x(i * 6)} y={H - 8} textAnchor="middle" className="fill-slate-400 text-[9px]">
            {l}
          </text>
        ))}
      </svg>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Late-night salivary cortisol detects the lost nadir; the 1-mg dexamethasone test detects lost feedback; 24-h urine cortisol measures the total load.
      </p>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Pick the first-line test for this patient                           */
/* ------------------------------------------------------------------ */

const SITUATIONS: { id: string; label: string; tone: 'ok' | 'warn'; advice: string; refs?: string[] }[] = [
  { id: 'default', label: 'No special circumstances', tone: 'ok', advice: 'Any two of: 1-mg DST, late-night salivary cortisol (≥ 2), 24-h urine free cortisol (≥ 2).' },
  { id: 'estrogen', label: 'Oral oestrogen', tone: 'warn', advice: 'Avoid the DST (oestrogen raises CBG and total cortisol) — use saliva or urine, or repeat the DST ≥ 6 weeks off oestrogen.' },
  { id: 'pregnancy', label: 'Pregnancy', tone: 'warn', advice: 'Use 24-h urine free cortisol (interpret against pregnancy changes); avoid the DST.' },
  { id: 'aed', label: 'Carbamazepine, phenytoin, rifampicin', tone: 'warn', advice: 'These speed dexamethasone metabolism → false-positive DST. Use saliva or urine.' },
  { id: 'ckd', label: 'eGFR < 60', tone: 'warn', advice: 'Urine free cortisol falls with renal impairment (false negative). Use the 1-mg DST.' },
  { id: 'incidentaloma', label: 'Adrenal incidentaloma', tone: 'ok', advice: '1-mg DST (cut-off 1.8 µg/dL, 50 nmol/L) for every patient; saliva and urine are often normal in mild autonomous cortisol secretion.', refs: ['fassnacht2023'] },
  { id: 'shift', label: 'Night-shift worker', tone: 'warn', advice: 'The rhythm is shifted: avoid late-night saliva. Use the DST or urine cortisol.' },
  { id: 'cyclic', label: 'Suspected cyclic disease', tone: 'ok', advice: 'Repeated late-night salivary cortisol (or urine cortisol) timed with symptoms.' },
];

function TestPicker() {
  const [id, setId] = useState('default');
  const s = SITUATIONS.find((x) => x.id === id)!;
  return (
    <Card title="Choose the first-line test for this patient">
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Patient situation">
        {SITUATIONS.map((x) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={x.id === id}
            onClick={() => setId(x.id)}
            className={cx(
              'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
              x.id === id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:text-slate-200',
            )}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div className="mt-4">
        <ResultBox tone={s.tone} title={s.label}>
          <p>{s.advice}</p>
          <Cite ids={s.refs ?? ['nieman2008', 'fleseriu2021']} />
        </ResultBox>
      </div>
    </Card>
  );
}

export default function Cushing() {
  return (
    <ModuleShell id="cushing">
      <Section id="suspect" lead="Exclude exogenous glucocorticoids first — every route. Then test only people whose features make Cushing syndrome plausible; testing everyone with obesity or diabetes mostly finds false positives.">
        <FeatureSorter />
      </Section>

      <Section id="screen" lead="Confirm hypercortisolism with at least two different first-line tests that agree. Nothing about localisation matters until this step is solid.">
        <CortisolRhythm />
        <CompareTable
          caption="First-line tests"
          columns={['1-mg overnight DST', 'Late-night salivary cortisol', '24-h urine free cortisol']}
          rows={[
            { label: 'Detects', cells: ['Lost glucocorticoid feedback', 'Lost circadian nadir', 'Total cortisol load'] },
            { label: 'Abnormal', cells: ['08:00 cortisol > 1.8 µg/dL (50 nmol/L)', 'Above the assay’s upper limit (≥ 2 samples)', 'Above the upper limit (≥ 2 collections)'] },
            { label: 'False positive', cells: ['Oestrogen, CYP3A4 inducers, missed tablet, acute illness', 'Smoking, chewing tobacco or liquorice; shift work', 'Fluid intake > 5 L/day, pseudo-Cushing'] },
            { label: 'False negative', cells: ['CYP3A4 inhibitors (slow dexamethasone clearance)', 'Cyclic disease between cycles', 'eGFR < 60, cyclic disease'] },
          ]}
        />
        <TestPicker />
        <Callout kind="pitfall" title="Non-neoplastic hypercortisolism (pseudo-Cushing)" refs={['fleseriu2021']}>
          Depression, alcohol excess, severe obesity, poorly controlled diabetes and PCOS can mildly activate the axis. Urine cortisol is usually &lt; 3× the upper limit. If doubt persists, use the dexamethasone–CRH or desmopressin test, or treat the condition and retest.
        </Callout>
      </Section>

      <Section id="localize" lead="ACTH splits the problem in two; MRI and, when needed, petrosal sinus sampling find a pituitary source.">
        <KeyNumbers
          items={[
            { value: '< 10 pg/mL', label: 'ACTH: adrenal (ACTH-independent)' },
            { value: '> 20 pg/mL', label: 'ACTH: ACTH-dependent — pituitary or ectopic' },
            { value: '≥ 10 mm', label: 'pituitary adenoma + concordant tests: IPSS not needed' },
            { value: '≥ 2 / ≥ 3', label: 'IPSS central:peripheral ACTH, basal / after CRH or desmopressin', tone: 'info' },
          ]}
        />
        <DecisionTree tree={CUSHING_TREE} />
        <CompareTable
          caption="Clues to the source"
          columns={['Cushing disease', 'Ectopic ACTH', 'Adrenal']}
          rows={[
            { label: 'Frequency', cells: ['Most common endogenous cause', 'Less common; older, often male', 'Adenoma, carcinoma or bilateral hyperplasia'] },
            { label: 'Tempo', cells: ['Months to years', 'Can be weeks, severe', 'Gradual (carcinoma faster)'] },
            { label: 'Potassium', cells: ['Usually normal', 'Often very low', 'Usually normal'] },
            { label: 'Biochemistry', cells: ['Moderate cortisol excess; responds to CRH/desmopressin', 'Very high cortisol and ACTH', 'ACTH suppressed'] },
            { label: 'Imaging', cells: ['Pituitary MRI (adenoma often small or not seen)', 'CT neck to pelvis, then somatostatin-receptor PET', 'Adrenal CT; carcinoma: large, heterogeneous, > 20 HU'] },
          ]}
        />
      </Section>

      <Section id="treat" lead="Remove the source when possible; control cortisol fast when the patient is sick; replace glucocorticoid after successful surgery.">
        <Steps
          items={[
            { when: 'Severe disease', title: 'Control cortisol now', body: 'Oral metyrapone or osilodrostat (hours to days); IV etomidate in the ICU. Correct potassium (spironolactone helps), treat hyperglycaemia, give thromboprophylaxis and consider Pneumocystis prophylaxis.', tone: 'danger' },
            { when: 'First-line', title: 'Surgery', body: 'Transsphenoidal surgery by an experienced pituitary surgeon; adrenalectomy for adrenal tumours; resection of an ectopic source when found.' },
            { when: 'Days 1–3', title: 'Check for remission', body: 'Morning cortisol < 2 µg/dL (55 nmol/L) after pituitary surgery predicts remission — about 80% of microadenomas and 60% of macroadenomas in experienced hands. Start glucocorticoid replacement.', tone: 'ok' },
            { when: 'Weeks–years', title: 'Recovery and recurrence', body: 'The axis can take months to years to recover; taper and test. Screen for recurrence with late-night salivary cortisol for life.' },
            { when: 'Persistent disease', title: 'Second-line options', body: 'Repeat surgery, medical therapy, radiotherapy, or bilateral adrenalectomy (definitive, lifelong replacement, watch for corticotroph tumour progression).', refs: ['fleseriu2021'] },
          ]}
        />
        <CompareTable
          caption="Medical therapy"
          columns={['How it works', 'Watch for']}
          rows={[
            { label: 'Osilodrostat, metyrapone', cells: ['Block 11β-hydroxylase — fast', 'Adrenal insufficiency; precursor build-up → hypokalaemia, hypertension; hirsutism'] },
            { label: 'Ketoconazole, levoketoconazole', cells: ['Block several steroidogenic enzymes (ketoconazole 400–1200 mg/day)', 'Hepatotoxicity, QT prolongation, drug interactions, hypogonadism in men'] },
            { label: 'Etomidate', cells: ['IV, works within hours', 'Sedation at higher doses; ICU only'] },
            { label: 'Pasireotide, cabergoline', cells: ['Act on the corticotroph adenoma (Cushing disease only)', 'Hyperglycaemia (pasireotide); modest efficacy (cabergoline)'] },
            { label: 'Mifepristone', cells: ['Glucocorticoid-receptor blocker', 'Cortisol rises and cannot guide dosing; hypokalaemia; endometrial thickening'] },
          ]}
        />
        <Callout kind="evidence" title="After surgery" refs={['fleseriu2021']}>
          Thrombosis risk persists after cure: consider extending thromboprophylaxis to 30 days. Hypertension, diabetes, bone loss and mood often improve but may not resolve — keep treating them.
        </Callout>
      </Section>

      <Section id="pitfalls">
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ['Missing exogenous steroids', 'Inhaled, nasal, topical and injected steroids count — especially with ritonavir, cobicistat or itraconazole.'],
            ['One abnormal test = Cushing', 'Confirm with two concordant first-line tests.'],
            ['Localising before confirming', 'Pituitary incidentalomas are common; MRI and IPSS cannot diagnose hypercortisolism.'],
            ['DST on the pill', 'Oestrogen raises CBG — false positive. Use saliva or urine.'],
            ['Using the 5 µg/dL DST cut-off', 'It misses mild disease; 1.8 µg/dL is the screening cut-off.'],
            ['Waiting to localise a crashing patient', 'Severe hypercortisolism kills through sepsis, thrombosis and hypokalaemia: control cortisol first.'],
            ['Forgetting replacement after successful surgery', 'The remaining corticotrophs or adrenal are suppressed — adrenal insufficiency is expected and good news.'],
            ['Treating IPSS lateralisation as reliable', 'It guides poorly which side of the pituitary to explore.'],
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
