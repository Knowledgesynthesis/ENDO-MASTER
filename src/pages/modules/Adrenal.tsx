import { useState } from 'react';
import { ModuleShell, Section } from '../../components/module/ModuleShell';
import { CompareTable, FlowArrow, FlowNode, FlowRow, KeyNumbers, Steps } from '../../components/module/content';
import { BulletList, Callout, Card, Cite, cx } from '../../components/ui/primitives';
import { CosyntropinTool, RecoveryCortisolTool, SteroidTool } from '../../components/tools/AdrenalTools';
import { AxisSimulator } from '../../components/viz/AxisSimulator';
import { HPA_AXIS } from '../../data/axes';

/* Sick-day rules as tap-to-reveal cards: decide first, then check. */
const STRESS: { situation: string; action: string; tone: 'ok' | 'warn' | 'danger' }[] = [
  { situation: 'Fever, flu-like illness or infection needing antibiotics', action: 'Double the usual daily dose (e.g. hydrocortisone 20 + 10 + 10 mg) until recovered, usually 2–3 days.', tone: 'warn' },
  { situation: 'Vomiting or diarrhoea — cannot keep tablets down', action: 'Hydrocortisone 100 mg IM now, repeat after 6 h if still unwell, and go to hospital.', tone: 'danger' },
  { situation: 'Severe illness, trauma or ICU', action: 'Hydrocortisone 100 mg IV/IM, then 200 mg/24 h by infusion or 50 mg every 6 h.', tone: 'danger' },
  { situation: 'Major surgery under general anaesthesia', action: 'Hydrocortisone 100 mg IV at induction, then 200 mg/24 h; double the oral dose for ~48 h afterwards, longer after complicated surgery.', tone: 'danger' },
  { situation: 'Already on prednisone ≥ 50 mg, dexamethasone ≥ 6–8 mg or hydrocortisone ≥ 200 mg daily', action: 'No extra dose is needed — this already exceeds stress cover.', tone: 'ok' },
];

function SickDayCards() {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  return (
    <Card title="Sick-day rules — decide, then tap to check">
      <div className="grid gap-3 sm:grid-cols-2">
        {STRESS.map((s, i) => (
          <button
            key={s.situation}
            type="button"
            onClick={() => setOpen((o) => ({ ...o, [i]: !o[i] }))}
            aria-expanded={!!open[i]}
            className={cx(
              'rounded-xl border p-3 text-left text-sm transition-colors',
              open[i]
                ? s.tone === 'danger'
                  ? 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40'
                  : s.tone === 'warn'
                    ? 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40'
                    : 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40'
                : 'border-slate-200 hover:border-brand-400 dark:border-slate-700',
            )}
          >
            <div className="font-semibold text-slate-900 dark:text-white">{s.situation}</div>
            <div className="mt-1 text-slate-700 dark:text-slate-300">{open[i] ? s.action : <span className="text-xs text-slate-500">Tap to reveal</span>}</div>
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        Every patient: steroid emergency card, an injection kit and training for a family member. <Cite ids={['giai2024', 'bornstein2016', 'simpson2020']} />
      </p>
    </Card>
  );
}

export default function Adrenal() {
  return (
    <ModuleShell id="adrenal">
      <Section id="axis" lead="Switch between diseases. Watch ACTH: high when the adrenal fails, low when the pituitary fails or when steroids are given. The mineralocorticoid axis (renin–aldosterone) runs separately — which explains who needs fludrocortisone.">
        <AxisSimulator config={HPA_AXIS} initial="addison" />
      </Section>

      <Section id="types" lead="Where the axis is broken decides what is missing and what to replace.">
        <CompareTable
          caption="Three kinds of adrenal insufficiency"
          columns={['Primary (Addison)', 'Secondary / tertiary', 'Glucocorticoid-induced']}
          rows={[
            { label: 'Lesion', cells: ['Adrenal cortex', 'Pituitary or hypothalamus', 'Suppressed by exogenous glucocorticoid'] },
            { label: 'ACTH', cells: ['High', 'Low or inappropriately normal', 'Low'] },
            { label: 'Aldosterone', cells: ['Deficient: renin ↑, K⁺ ↑, salt craving', 'Preserved', 'Preserved'] },
            { label: 'Skin', cells: ['Hyperpigmentation (palmar creases, gums, scars)', 'Pale', 'Often Cushingoid'] },
            { label: 'Common causes', cells: ['Autoimmune, TB, haemorrhage, metastases, adrenoleukodystrophy, checkpoint inhibitors', 'Tumour, surgery, radiotherapy, apoplexy, hypophysitis', 'Oral, inhaled, injected or topical steroids; CYP3A4 inhibitors'] },
            { label: 'Replace', cells: ['Hydrocortisone + fludrocortisone', 'Hydrocortisone only', 'Physiological dose until the axis recovers'] },
          ]}
        />
        <Callout kind="pearl" title="Hyponatraemia does not mean primary" refs={['bornstein2016']}>
          Cortisol deficiency alone causes hyponatraemia (cortisol normally restrains AVP), so it occurs in secondary disease too. Hyperkalaemia and pigmentation are the features that point to the adrenal.
        </Callout>
      </Section>

      <Section id="crisis" lead="Adrenal crisis is shock that responds to hydrocortisone and not much else. Treat on suspicion; tests can wait.">
        <div className="card">
          <FlowRow>
            <FlowNode title="Known or suspected AI" sub="or on long-term steroids" />
            <FlowArrow label="trigger" />
            <FlowNode title="Infection, vomiting, surgery, missed doses" tone="warn" />
            <FlowArrow />
            <FlowNode title="Hypotension or shock, vomiting, abdominal pain, confusion" sub="↓ Na⁺, ↑ K⁺ (primary), ↓ glucose" tone="danger" />
          </FlowRow>
        </div>
        <KeyNumbers
          items={[
            { value: '100 mg', label: 'hydrocortisone IV or IM immediately', tone: 'danger' },
            { value: '200 mg/24 h', label: 'then by infusion or 50 mg every 6 h' },
            { value: '1 L', label: 'isotonic saline in the first hour; dextrose if hypoglycaemic' },
            { value: '1–3 days', label: 'taper to oral replacement once the trigger is controlled' },
          ]}
        />
        <Steps
          items={[
            { when: 'Now', title: 'Hydrocortisone', body: 'Draw cortisol and ACTH only if it causes no delay. If no IV access, give it IM.', tone: 'danger' },
            { when: 'First hour', title: 'Fluids and glucose', body: 'Isotonic saline 1 L, then guided by haemodynamics; cardiac monitoring for hyperkalaemia.' },
            { when: 'Hours', title: 'Treat the trigger', body: 'Cultures, antibiotics, antiemetics. Fludrocortisone is unnecessary while hydrocortisone is ≥ 50 mg/day.' },
            { when: 'Before discharge', title: 'Prevent the next one', body: 'Review sick-day rules, prescribe an injection kit, steroid emergency card, check why it happened.', refs: ['bornstein2016', 'arlt2016'] },
          ]}
        />
      </Section>

      <Section id="testing" lead="Test in the morning, against an assay-specific cut-off, and with the confounders in mind.">
        <div className="grid gap-4 md:grid-cols-3">
          <Card title="1 · Morning cortisol + ACTH">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              08:00–09:00. Cortisol &lt; 5 µg/dL (140 nmol/L) with ACTH &gt; 2× the upper limit strongly suggests primary AI. A clearly normal value makes AI unlikely; intermediate values need dynamic testing.
            </p>
          </Card>
          <Card title="2 · 250 µg cosyntropin test">
            <p className="text-sm text-slate-700 dark:text-slate-300">Cortisol at 30 (or 60) min. The cut-off depends on the assay: ~14–15 µg/dL for modern monoclonal and LC-MS/MS assays, 18 µg/dL for older polyclonal assays.</p>
          </Card>
          <Card title="3 · Find the cause (primary)">
            <p className="text-sm text-slate-700 dark:text-slate-300">21-hydroxylase antibodies. If negative: adrenal CT (TB, haemorrhage, metastases) and, in men, very-long-chain fatty acids for adrenoleukodystrophy.</p>
          </Card>
        </div>
        <CosyntropinTool />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pitfall" title="Recent pituitary insult" refs={['bornstein2016']}>
            For 4–6 weeks after pituitary surgery or apoplexy the adrenals have not yet atrophied, so the cosyntropin test can be falsely normal. Use morning cortisol and clinical judgement.
          </Callout>
          <Callout kind="pitfall" title="Binding proteins and steroids" refs={['bornstein2016']}>
            Oral oestrogen and pregnancy raise CBG (total cortisol looks reassuring); cirrhosis, nephrotic syndrome and critical illness lower it. Hydrocortisone and prednisolone cross-react with cortisol assays — hold ≥ 24 h; dexamethasone does not.
          </Callout>
        </div>
      </Section>

      <Section id="replacement" lead="Mimic the daily rhythm with the lowest dose that keeps the patient well, and teach three rules: double, inject, go.">
        <KeyNumbers
          items={[
            { value: '15–25 mg', label: 'hydrocortisone daily, in 2–3 doses (largest on waking)' },
            { value: '3–5 mg', label: 'prednisolone once or twice daily — an alternative' },
            { value: '50–100 µg', label: 'fludrocortisone (primary AI only); no salt restriction' },
            { value: 'Upper-normal', label: 'renin target when titrating fludrocortisone' },
          ]}
        />
        <SickDayCards />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pearl" title="Monitor clinically" refs={['bornstein2016']}>
            Titrate hydrocortisone to energy, weight, blood pressure and signs of excess. ACTH and serum cortisol levels are not useful for dosing; ACTH stays high in primary AI. Women with low libido or energy despite optimal replacement may try DHEA.
          </Callout>
          <Callout kind="info" title="Drug interactions" refs={['bornstein2016']}>
            CYP3A4 inducers (rifampicin, carbamazepine, phenytoin) increase hydrocortisone needs; strong inhibitors (ritonavir, cobicistat, itraconazole) reduce them and can cause Cushing syndrome.
          </Callout>
        </div>
      </Section>

      <Section id="giai" lead="The most common adrenal insufficiency comes from the pharmacy. The 2024 ESE/Endocrine Society guideline replaced routine testing with a simple taper-then-check approach.">
        <Steps
          items={[
            { when: '< 3–4 weeks', title: 'Stop without taper or testing', body: 'Any dose, any route — unless the disease itself needs a taper.', tone: 'ok' },
            { when: 'Longer courses', title: 'Taper to a physiological dose', body: 'As the disease allows (table in the tool). No testing while the dose is supraphysiological.' },
            { when: 'Long-acting steroid', title: 'Switch dexamethasone or betamethasone', body: 'To hydrocortisone or prednisolone near physiological doses, so the axis can recover.' },
            { when: 'Physiological dose', title: 'Keep tapering, or check a morning cortisol', body: '> 10 µg/dL: stop. 5–10: continue and retest in weeks to months. < 5: continue and retest in months.', tone: 'warn' },
            { when: '> 1 year', title: 'No recovery', body: 'Refer to endocrinology. Fludrocortisone is not needed.', refs: ['giai2024'] },
          ]}
        />
        <SteroidTool />
        <div className="grid gap-5 lg:grid-cols-2">
          <RecoveryCortisolTool />
          <Card title="Easy to miss">
            <BulletList
              className="text-sm text-slate-700 dark:text-slate-300"
              items={[
                'Inhaled, intra-articular, topical and nasal steroids count — especially combined, or with ritonavir, cobicistat or itraconazole.',
                'Anyone on, or recently tapered from, supraphysiological doses needs stress cover if not tested.',
                'Withdrawal symptoms during a taper (myalgia, fatigue) are not adrenal insufficiency — slow down rather than stop tapering.',
              ]}
            />
            <div className="mt-2">
              <Cite ids={['giai2024']} />
            </div>
          </Card>
        </div>
      </Section>

      <Section id="pitfalls">
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ['Waiting for a cosyntropin test in shock', 'Give hydrocortisone first; draw cortisol and ACTH beforehand only if it causes no delay, and test formally once stable.'],
            ['Applying 18 µg/dL to every assay', 'Modern assays need ~14–15 µg/dL; using 18 over-diagnoses AI.'],
            ['Testing while on prednisolone', 'It cross-reacts with cortisol assays — hold ≥ 24 h. Dexamethasone does not cross-react but suppresses the axis for longer.'],
            ['Levothyroxine before hydrocortisone', 'Thyroid hormone speeds cortisol clearance and can precipitate crisis.'],
            ['Fludrocortisone in secondary AI', 'Renin–aldosterone is intact; it adds only hypertension and hypokalaemia.'],
            ['Oral stress dose when vomiting', 'Tablets do not get absorbed — inject.'],
            ['Normal cosyntropin test after recent pituitary surgery', 'Too early to atrophy — falsely reassuring for 4–6 weeks.'],
            ['Forgetting non-oral steroids', 'Inhaled fluticasone with ritonavir is a classic cause of iatrogenic Cushing and then AI.'],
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
