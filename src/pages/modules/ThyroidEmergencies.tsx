import { useState } from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { ModuleShell, Section } from '../../components/module/ModuleShell';
import { CompareTable, FlowArrow, FlowNode, FlowRow, KeyNumbers, Steps } from '../../components/module/content';
import { BulletList, Callout, Card, Cite, NumberField, ResultBox, Toggle, cx } from '../../components/ui/primitives';
import { StormScoreTool } from '../../components/tools/ThyroidTools';

/* ------------------------------------------------------------------ */
/* Storm pipeline: give drugs in order and watch which steps they block */
/* ------------------------------------------------------------------ */

type StepId = 'synthesis' | 'release' | 'conversion' | 'recirculation' | 'adrenergic' | 'systemic';
type DrugId = 'thionamide' | 'iodine' | 'beta' | 'steroid' | 'resin' | 'support';

const STEPS: { id: StepId; title: string; sub: string }[] = [
  { id: 'synthesis', title: 'Synthesis', sub: 'TPO makes new T4/T3' },
  { id: 'release', title: 'Release', sub: 'stored hormone leaves the gland' },
  { id: 'conversion', title: 'T4 → T3', sub: 'peripheral deiodination' },
  { id: 'recirculation', title: 'Gut recycling', sub: 'enterohepatic circulation' },
  { id: 'adrenergic', title: 'Adrenergic effects', sub: 'tachycardia, AF, tremor' },
  { id: 'systemic', title: 'Decompensation', sub: 'fever, failure, delirium' },
];

const DRUGS: { id: DrugId; name: string; dose: string; blocks: StepId[]; partial?: StepId[]; note: string; core: boolean }[] = [
  {
    id: 'thionamide',
    name: 'Thionamide',
    dose: 'PTU 500–1000 mg load, then 250 mg every 4 h — or methimazole 60–80 mg/day (IV methimazole if unable to absorb)',
    blocks: ['synthesis'],
    partial: ['conversion'],
    note: 'Stops new hormone. High-dose PTU (≥ 400 mg/day) also inhibits T4→T3 conversion; outcomes with methimazole are similar.',
    core: true,
  },
  {
    id: 'iodine',
    name: 'Inorganic iodide',
    dose: 'SSKI 5 drops (0.25 mL, 250 mg) every 6 h, or Lugol solution — at least 1 h after the thionamide',
    blocks: ['release'],
    partial: ['synthesis'],
    note: 'Rapidly blocks release of stored hormone (and acutely, synthesis). Useless in thyroiditis or exogenous thyrotoxicosis.',
    core: true,
  },
  {
    id: 'beta',
    name: 'β-blocker',
    dose: 'Propranolol 60–80 mg every 4 h (ATA) or β₁-selective: landiolol/esmolol IV, bisoprolol 2.5–5 mg orally (JTA); target HR ≤ 130',
    blocks: ['adrenergic'],
    partial: ['conversion'],
    note: 'Controls rate and adrenergic symptoms. Propranolol > 160 mg/day also lowers T3 modestly. Stop if HR < 80, SBP < 80 mmHg or cardiac index ≤ 2.2.',
    core: true,
  },
  {
    id: 'steroid',
    name: 'Glucocorticoid',
    dose: 'Hydrocortisone 300 mg IV, then 100 mg every 8 h (or dexamethasone 8 mg/day)',
    blocks: ['conversion'],
    partial: ['systemic'],
    note: 'Reduces T4→T3 conversion and covers relative adrenal insufficiency.',
    core: true,
  },
  {
    id: 'resin',
    name: 'Cholestyramine',
    dose: '4 g three or four times daily',
    blocks: ['recirculation'],
    note: 'Adjunct. Most useful when thionamides cannot be used or after a levothyroxine overdose.',
    core: false,
  },
  {
    id: 'support',
    name: 'Supportive care',
    dose: 'Paracetamol + external cooling (no salicylates), IV fluids with dextrose, treat the trigger, ICU',
    blocks: ['systemic'],
    note: 'Salicylates displace T4 from binding proteins and raise free hormone.',
    core: true,
  },
];

function StormPipeline() {
  const [given, setGiven] = useState<DrugId[]>([]);
  const has = (d: DrugId) => given.includes(d);
  const stepState = (s: StepId): 'blocked' | 'partial' | 'open' => {
    if (given.some((g) => DRUGS.find((d) => d.id === g)!.blocks.includes(s))) return 'blocked';
    if (given.some((g) => DRUGS.find((d) => d.id === g)!.partial?.includes(s))) return 'partial';
    return 'open';
  };
  const iodineFirst = has('iodine') && given.indexOf('iodine') < (has('thionamide') ? given.indexOf('thionamide') : Infinity);
  const coreDone = DRUGS.filter((d) => d.core).every((d) => has(d.id));
  const last = given.length ? DRUGS.find((d) => d.id === given[given.length - 1]) : null;

  return (
    <Card
      title="Block every step — choose the order"
      actions={
        <button type="button" className="btn-ghost !px-2 !py-1 text-xs" onClick={() => setGiven([])} disabled={!given.length}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Reset
        </button>
      }
    >
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6" aria-label="Steps of thyroid hormone action">
        {STEPS.map((s, i) => {
          const st = stepState(s.id);
          return (
            <li
              key={s.id}
              className={cx(
                'relative rounded-xl border p-2.5 text-center transition-colors duration-300',
                st === 'blocked' && 'border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40',
                st === 'partial' && 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40',
                st === 'open' && 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40',
              )}
            >
              <div className="text-[0.65rem] font-semibold text-slate-500">{i + 1}</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{s.title}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">{s.sub}</div>
              <div className={cx('mt-1 text-[0.7rem] font-bold uppercase', st === 'blocked' ? 'text-emerald-700 dark:text-emerald-300' : st === 'partial' ? 'text-amber-700 dark:text-amber-300' : 'text-rose-700 dark:text-rose-300')}>
                {st === 'blocked' ? 'Blocked' : st === 'partial' ? 'Partly blocked' : 'Active'}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-4">
        <div className="label">Give a drug (tap in the order you would give them)</div>
        <div className="flex flex-wrap gap-2">
          {DRUGS.map((d) => (
            <button
              key={d.id}
              type="button"
              disabled={has(d.id)}
              onClick={() => setGiven((g) => [...g, d.id])}
              className={cx(
                'rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors',
                has(d.id)
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-slate-300 text-slate-700 hover:border-brand-500 hover:text-brand-700 dark:border-slate-700 dark:text-slate-200',
              )}
            >
              {has(d.id) && <span className="mr-1 tabular-nums">{given.indexOf(d.id) + 1}.</span>}
              {d.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3" aria-live="polite">
        {iodineFirst && (
          <ResultBox tone="danger" title="Iodine went in before the thionamide">
            In a hyperfunctioning gland, iodine without a thionamide on board is substrate for new hormone. ATA: start iodide at least 1 h after the thionamide. The Japanese guideline gives them together — neither gives iodine first or alone. <Cite ids={['ata2016', 'satoh2016']} />
          </ResultBox>
        )}
        {last && (
          <ResultBox tone="info" title={last.name}>
            <p className="font-medium">{last.dose}</p>
            <p>{last.note}</p>
          </ResultBox>
        )}
        {coreDone && !iodineFirst && (
          <ResultBox tone="ok" title="Every step is covered" icon={<ShieldCheck className="h-5 w-5" aria-hidden />}>
            Thionamide → iodide → β-blocker → glucocorticoid → cooling, fluids and the trigger. Reassess at 24–48 h; no improvement → plasmapheresis.
          </ResultBox>
        )}
        {!given.length && <p className="text-sm text-slate-600 dark:text-slate-400">Red steps are still driving the storm. Choose drugs one at a time.</p>}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Myxoedema coma: IV levothyroxine dosing                              */
/* ------------------------------------------------------------------ */

function MyxoedemaDoseTool() {
  const [weight, setWeight] = useState<number | null>(60);
  const [frail, setFrail] = useState(true);
  const daily = weight != null ? Math.round((1.6 * weight * 0.75) / 5) * 5 : null;
  return (
    <Card title="IV levothyroxine for myxoedema coma">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Weight" value={weight} onChange={setWeight} unit="kg" min={20} max={250} />
        <div className="flex items-end">
          <Toggle label="Older, small, coronary disease or arrhythmia" checked={frail} onChange={setFrail} />
        </div>
      </div>
      {daily != null && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="text-xs font-semibold text-slate-500 uppercase">Loading dose</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">{frail ? '200 µg' : '300–400 µg'}</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">IV once, after hydrocortisone</div>
          </div>
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="text-xs font-semibold text-slate-500 uppercase">Then daily IV</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">≈ {daily} µg</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">1.6 µg/kg × 0.75 (IV bioequivalence) until oral intake is reliable</div>
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-slate-500">
        Optional IV liothyronine 5–20 µg, then 2.5–10 µg every 8 h (lower end if older or cardiac). <Cite ids={['ata2014']} />
      </p>
    </Card>
  );
}

export default function ThyroidEmergencies() {
  return (
    <ModuleShell id="thyroid-emergencies">
      <Section id="storm-recognize" lead="Storm is thyrotoxicosis plus organ decompensation. Free T4 does not separate storm from compensated thyrotoxicosis — the bedside does: fever, tachycardia, CNS change, GI–hepatic dysfunction, heart failure.">
        <div className="card">
          <FlowRow>
            <FlowNode title="Untreated or under-treated hyperthyroidism" sub="usually Graves" />
            <FlowArrow label="trigger" />
            <FlowNode title="Infection, surgery, iodine load, stopped antithyroid drugs, delivery, trauma, DKA" tone="warn" />
            <FlowArrow />
            <FlowNode title="Decompensation" sub="hyperthermia, AF/heart failure, delirium, jaundice" tone="danger" />
          </FlowRow>
        </div>
        <StormScoreTool />
        <KeyNumbers
          items={[
            { value: '~11%', label: 'mortality in 356 Japanese patients (38 deaths)', tone: 'danger' },
            { value: '½', label: 'of deaths from heart failure or multi-organ failure', tone: 'danger' },
            { value: '≥ 45', label: 'BWPS: highly suggestive of storm' },
            { value: 'TS1 / TS2', label: 'JTA: definite / suspected storm' },
          ]}
        />
        <p className="text-xs text-slate-500">
          <Cite ids={['satoh2016', 'akamizu2012', 'burch1993', 'ata2016']} />
        </p>
      </Section>

      <Section id="storm-treat" lead="Each drug blocks a different step between the gland and the tissues. Start treatment on clinical grounds — do not wait for hormone results.">
        <StormPipeline />
        <Steps
          items={[
            { when: '0 h', title: 'ICU, monitoring, β-blocker', body: 'Continuous ECG, fluids with dextrose (glycogen is depleted). Rate control as above; short-acting IV β₁-selective agents when heart failure is possible.', tone: 'danger' },
            { when: '0 h', title: 'Thionamide', body: 'PTU or methimazole by mouth or nasogastric tube; IV methimazole where available if gut function or consciousness is impaired.' },
            { when: '≥ 1 h after thionamide', title: 'Inorganic iodide', body: 'SSKI or Lugol solution every 6 h, orally or by nasogastric tube.', tone: 'warn' },
            { when: '0–1 h', title: 'Hydrocortisone', body: '300 mg IV, then 100 mg every 8 h; taper as the storm settles.' },
            { when: 'Throughout', title: 'Cooling and the trigger', body: 'Paracetamol, cooling blankets or ice packs; cultures and empirical antibiotics if infection is likely.' },
            { when: '24–48 h', title: 'Reassess', body: 'No clinical improvement → therapeutic plasmapheresis. Taper iodide before the thionamide; follow FT4/FT3, not TSH.', refs: ['satoh2016'] },
          ]}
        />
        <Callout kind="evidence" title="PTU or methimazole?" refs={['lee2023', 'satoh2016']}>
          In 1,383 US ICU patients with storm, mortality was 8.5% with PTU vs 6.3% with methimazole (adjusted difference 0.6%, not significant), with similar adverse events. Japanese survey data also showed no difference. High-dose PTU lowers T3 faster; methimazole is longer-acting and less hepatotoxic. Either is acceptable — choose by route and liver.
        </Callout>
      </Section>

      <Section id="storm-special" lead="When the standard regimen is not enough, or cannot be used.">
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="danger" title="Heart failure and shock" refs={['satoh2016']}>
            Thyrotoxic cardiomyopathy can depend on its heart rate. Use landiolol (1–10 µg/kg/min) or esmolol, titrated to HR ≤ 130; stop if SBP &lt; 80 mmHg or cardiac index ≤ 2.2. AF: digoxin if renal function allows; cardioversion if haemodynamics collapse (after excluding left-atrial thrombus); anticoagulate by stroke risk.
          </Callout>
          <Callout kind="pitfall" title="Thionamides contraindicated (agranulocytosis, liver failure)" refs={['satoh2016', 'ata2016']}>
            Iodide, glucocorticoid, β-blocker and cholestyramine; lithium (monitor levels) if iodide cannot be used; plasmapheresis as a bridge to thyroidectomy.
          </Callout>
          <Callout kind="info" title="Refractory storm: plasmapheresis, then surgery" refs={['satoh2016']}>
            Plasmapheresis if no improvement within 24–48 h (weak recommendation, low-quality evidence). Emergency thyroidectomy had 10% postoperative mortality in a 49-patient series — consider it after plasmapheresis has failed.
          </Callout>
          <Callout kind="pearl" title="No hyperthyroidism, no thionamide" refs={['satoh2016']}>
            Destructive thyroiditis, amiodarone type 2 and levothyroxine overdose release preformed hormone: thionamides and iodide do not help. Use β-blocker, glucocorticoid and supportive care; cholestyramine for overdose.
          </Callout>
        </div>
        <Callout kind="info" title="Pregnancy" refs={['ata2026preg']}>
          Treat storm with the same drugs. PTU is preferred in the first trimester. Involve obstetrics early for fetal monitoring.
        </Callout>
      </Section>

      <Section id="myxedema" lead="Myxoedema coma is decompensated long-standing hypothyroidism in an older patient, usually triggered by infection, cold, sedatives or an acute illness. Coma is not required — altered mentation plus hypothermia is enough to act.">
        <div className="card space-y-3">
          <FlowRow>
            <FlowNode title="Long-standing hypothyroidism" sub="often undiagnosed or stopped LT4" />
            <FlowArrow label="trigger" />
            <FlowNode title="Infection, cold, opioids/sedatives, stroke, MI, bleeding" tone="warn" />
            <FlowArrow />
            <FlowNode title="↓ mentation · ↓ temperature · ↓ ventilation" sub="hyponatraemia, hypoglycaemia, bradycardia, hypotension" tone="danger" />
          </FlowRow>
        </div>
        <KeyNumbers
          items={[
            { value: '29.5%', label: 'in-hospital mortality (Japan, 149 patients)', tone: 'danger' },
            { value: '77 y', label: 'mean age; older age and vasopressor use predict death' },
            { value: 'Before T4', label: 'stress-dose hydrocortisone until adrenal insufficiency is excluded', tone: 'warn' },
            { value: 'Passive', label: 'rewarming (blankets); active rewarming can cause vasodilatory collapse', tone: 'warn' },
          ]}
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <Steps
            items={[
              { when: 'First', title: 'ICU and airway', body: 'Hypercapnic respiratory failure is common — low threshold for ventilation. Avoid sedatives.', tone: 'danger' },
              { when: 'Draw, then treat', title: 'Cortisol, TSH, FT4', body: 'Do not wait for results. Hydrocortisone 100 mg IV every 8 h until adrenal insufficiency is excluded.' },
              { when: 'Then', title: 'IV levothyroxine', body: 'Loading dose 200–400 µg, then daily IV replacement (tool); add liothyronine only with monitoring.', refs: ['ata2014'] },
              { when: 'Throughout', title: 'Support and trigger', body: 'Cautious isotonic fluids, correct hyponatraemia within sodium limits, dextrose for hypoglycaemia, cultures and antibiotics.' },
              { when: 'Days 1–7', title: 'Monitor', body: 'FT4 (and T3) every 1–2 days; TSH falls slowly. Watch for arrhythmia and ischaemia as hormone rises.' },
            ]}
          />
          <MyxoedemaDoseTool />
        </div>
        <CompareTable
          caption="Storm vs myxoedema coma"
          columns={['Thyroid storm', 'Myxoedema coma']}
          rows={[
            { label: 'Temperature', cells: ['Hyperthermia', 'Hypothermia'] },
            { label: 'Heart', cells: ['Tachycardia, AF, high-output failure', 'Bradycardia, low voltage, effusion, hypotension'] },
            { label: 'Brain', cells: ['Agitation → delirium → coma', 'Slowing → stupor → coma'] },
            { label: 'Key labs', cells: ['Suppressed TSH, high FT4/FT3, raised bilirubin', 'Low FT4 (TSH high unless central), low Na⁺, high CO₂'] },
            { label: 'Steroid', cells: ['Hydrocortisone 300 mg then 100 mg q8h', 'Hydrocortisone 100 mg q8h before thyroid hormone'] },
            { label: 'Mortality', cells: ['~10%', '~30%'] },
          ]}
        />
        <p className="text-xs text-slate-500">
          <Cite ids={['ata2014', 'ono2017']} />
        </p>
      </Section>

      <Section id="pitfalls">
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ['Waiting for thyroid results', 'Storm and myxoedema coma are clinical diagnoses. Send bloods, then treat.'],
            ['Iodine first or alone', 'Without a thionamide, iodide can feed hormone synthesis.'],
            ['Aspirin for the fever', 'Salicylates displace T4 from binding proteins. Use paracetamol and cooling.'],
            ['Big β-blocker doses in low-output failure', 'Rate-dependent cardiomyopathy can collapse. Short-acting β₁-selective agents, titrated, with stop rules.'],
            ['Thionamides for thyroiditis', 'No synthesis to block. β-blocker, glucocorticoid, supportive care.'],
            ['Thyroid hormone before hydrocortisone', 'Myxoedema coma can coexist with adrenal insufficiency; T4 accelerates cortisol clearance.'],
            ['Active rewarming in myxoedema coma', 'Peripheral vasodilatation → hypotension. Blankets and a warm room.'],
            ['Following TSH in the first days', 'TSH lags by weeks. Titrate to FT4/FT3 and the patient.'],
          ].map(([t, b]) => (
            <Callout key={t} kind="pitfall" title={t}>
              {b}
            </Callout>
          ))}
        </div>
        <BulletList
          className="text-sm text-slate-700 dark:text-slate-300"
          items={['Central hypothyroidism can present as myxoedema coma with a normal or low TSH — check FT4 in every case.']}
        />
      </Section>
    </ModuleShell>
  );
}
