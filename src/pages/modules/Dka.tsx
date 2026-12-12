import { useState } from 'react';
import { ModuleShell, Section } from '../../components/module/ModuleShell';
import { CompareTable, FlowArrow, FlowNode, FlowRow, KeyNumbers, Steps } from '../../components/module/content';
import { BulletList, Callout, Card, Cite, cx } from '../../components/ui/primitives';
import { CrisisTool, PotassiumTool, ResolutionTool } from '../../components/tools/DkaTools';

/** Conceptual model: how much insulin is left decides whether ketogenesis or hyperglycaemia dominates. */
function InsulinSpectrum() {
  const [r, setR] = useState(8);
  // Lipolysis/ketogenesis is suppressed by far less insulin than is needed for glucose uptake.
  const ketones = Math.max(0, 100 - r * 4);
  const uptake = Math.min(100, r * 1.1);
  const phenotype = r < 15 ? 'DKA' : r < 28 ? 'Mixed DKA/HHS' : 'HHS';
  return (
    <Card title="Residual insulin decides the phenotype (conceptual)">
      <label htmlFor="insulin-reserve" className="label">
        Residual insulin effect
      </label>
      <input id="insulin-reserve" type="range" min={0} max={60} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-brand-600" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          { label: 'Lipolysis → ketogenesis', v: ketones, cls: 'bg-rose-500' },
          { label: 'Glucose uptake by muscle/fat', v: uptake, cls: 'bg-sky-500' },
        ].map((b) => (
          <div key={b.label}>
            <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>{b.label}</span>
              <span className="tabular-nums">{Math.round(b.v)}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div className={cx('h-full rounded-full transition-all duration-300', b.cls)} style={{ width: `${b.v}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-700 dark:text-slate-300">
        <span className={cx('mr-2 rounded-md px-2 py-0.5 text-xs font-bold text-white', phenotype === 'DKA' ? 'bg-rose-600' : phenotype === 'HHS' ? 'bg-sky-600' : 'bg-violet-600')}>{phenotype}</span>
        {phenotype === 'DKA'
          ? 'Near-absent insulin: unrestrained lipolysis floods the liver with fatty acids → ketoacidosis within hours to a day.'
          : phenotype === 'HHS'
            ? 'Enough insulin to suppress ketogenesis but not to clear glucose: days of osmotic diuresis → extreme hyperglycaemia and dehydration, little acidosis.'
            : 'Both processes active: the most dangerous combination (higher mortality than either alone).'}
      </p>
    </Card>
  );
}

export default function Dka() {
  return (
    <ModuleShell id="dka">
      <Section id="model" lead="Both crises start with too little insulin for the counter-regulatory hormones (glucagon, cortisol, catecholamines, growth hormone). How little decides which crisis you see.">
        <div className="card space-y-3">
          <FlowRow>
            <FlowNode title="Insulin ↓ + counter-regulatory hormones ↑" tone="danger" className="sm:w-48" />
            <FlowArrow />
            <FlowNode title="Liver glucose output ↑, uptake ↓" />
            <FlowArrow />
            <FlowNode title="Hyperglycaemia" sub="osmotic diuresis" />
            <FlowArrow />
            <FlowNode title="Loss of water, Na⁺, K⁺, phosphate" sub="hyperosmolality, AKI" tone="warn" />
          </FlowRow>
          <FlowRow>
            <FlowNode title="Absolute insulin deficiency" tone="danger" className="sm:w-48" />
            <FlowArrow />
            <FlowNode title="Lipolysis → free fatty acids" />
            <FlowArrow />
            <FlowNode title="Hepatic ketogenesis" sub="β-hydroxybutyrate, acetoacetate" />
            <FlowArrow />
            <FlowNode title="High anion-gap acidosis" tone="warn" />
          </FlowRow>
        </div>
        <InsulinSpectrum />
        <KeyNumbers
          items={[
            { value: '38 / 35 / 27%', label: 'US crisis admissions: DKA / HHS / mixed' },
            { value: '0.2–1.0%', label: 'Inpatient DKA mortality (type 1 → type 2)' },
            { value: '13×', label: '1-year mortality after a DKA admission vs general population (49× aged 15–39)', tone: 'danger' },
            { value: '~10%', label: 'of DKA is euglycaemic (glucose < 200 mg/dL)', tone: 'warn' },
          ]}
        />
        <p className="text-xs text-slate-500">
          Figures from the 2024 consensus. <Cite ids={['dka2024']} />
        </p>
      </Section>

      <Section id="diagnose" lead="The 2024 consensus dropped the 250 mg/dL glucose threshold and made blood β-hydroxybutyrate the ketone test of choice. Try the presets — then change one value at a time.">
        <CrisisTool />
        <CompareTable
          caption="Four presentations — tap “Self-test” to hide the cells"
          columns={['DKA', 'Euglycaemic DKA', 'Mixed DKA/HHS', 'HHS']}
          rows={[
            { label: 'Glucose', cells: ['≥ 200 mg/dL or known diabetes', '< 200 mg/dL', '≥ 600 mg/dL', '≥ 600 mg/dL'] },
            { label: 'β-OHB', cells: ['≥ 3.0 mmol/L', '≥ 3.0 mmol/L', '≥ 3.0 mmol/L', '< 3.0 mmol/L'] },
            { label: 'Acid–base', cells: ['pH < 7.3 and/or HCO₃⁻ < 18', 'pH < 7.3 and/or HCO₃⁻ < 18', 'Acidotic', 'pH ≥ 7.3, HCO₃⁻ ≥ 15'] },
            { label: 'Osmolality', cells: ['Variable', 'Normal-ish', 'Effective > 300', 'Effective > 300 (total > 320)'] },
            { label: 'Typical patient', cells: ['Type 1, insulin omission, infection, new diagnosis', 'SGLT2 inhibitor, pregnancy, fasting, surgery', 'Type 2 with severe illness', 'Older, type 2, days of polyuria'] },
            { label: 'Insulin', cells: ['0.1 U/kg/h', '0.1 U/kg/h + dextrose from the start', '0.1 U/kg/h', '0.05 U/kg/h'] },
          ]}
        />
        <Callout kind="pearl" title="Severity drives level of care" refs={['dka2024']}>
          Severe DKA = any of pH &lt; 7.0, HCO₃⁻ &lt; 10 mmol/L, β-OHB &gt; 6.0 mmol/L or stupor/coma → ICU. HHS and mixed crises → ICU or high-dependency unit.
        </Callout>
      </Section>

      <Section id="first-hours" lead="Fluids restore perfusion and start lowering glucose; potassium decides when insulin can start; dextrose keeps insulin running.">
        <Steps
          items={[
            {
              when: '0–15 min',
              title: 'Assess and sample',
              body: 'Two IV lines. Capillary glucose and β-OHB, venous gas, electrolytes (Na⁺, K⁺, Cl⁻, HCO₃⁻), creatinine, osmolality, phosphate, FBC, ECG, cultures and imaging as indicated, hCG. Weigh (or estimate) the patient.',
              tone: 'danger',
            },
            {
              when: '0–4 h',
              title: 'Fluids first',
              body: 'Isotonic saline or a balanced crystalloid at 500–1000 mL/h for 2–4 h; balanced crystalloids resolve DKA faster. Use 250 mL boluses with reassessment in older or frail patients, heart failure, ESKD or pregnancy.',
              refs: ['dka2024'],
            },
            {
              when: 'Before insulin',
              title: 'Potassium',
              body: 'K⁺ < 3.5: hold insulin, give ~10 mmol/h. K⁺ 3.5–5.0: add 20–30 mmol per litre. K⁺ > 5.0: none, recheck within 2 h.',
              tone: 'warn',
            },
            {
              when: 'K⁺ ≥ 3.5',
              title: 'Fixed-rate IV insulin 0.1 U/kg/h',
              body: 'No bolus needed if the infusion starts promptly. Mild–moderate uncomplicated DKA can be treated with SC rapid-acting analogue every 1–2 h outside ICU. Starting basal insulin 0.15–0.3 U/kg early reduces rebound hyperglycaemia.',
            },
            {
              when: 'Glucose < 250 mg/dL',
              title: 'Add dextrose, halve insulin',
              body: '5–10% dextrose with insulin 0.05 U/kg/h (euglycaemic DKA: dextrose from the start). Keep going until ketoacidosis resolves.',
            },
            {
              when: 'Every 1–4 h',
              title: 'Monitor and find the trigger',
              body: 'Glucose hourly; β-OHB, venous pH, electrolytes every 2–4 h. Infection, insulin omission, new type 1 diabetes, MI, stroke, pancreatitis, drugs (SGLT2 inhibitors, glucocorticoids, antipsychotics, checkpoint inhibitors), cocaine. Prophylactic LMWH unless contraindicated.',
            },
          ]}
        />
        <Callout kind="danger" title="Bicarbonate only below pH 7.0" refs={['dka2024']}>
          100 mmol sodium bicarbonate in 400 mL sterile water over 2 h, repeated until pH &gt; 7.0. Above 7.0 it adds hypokalaemia, hypoxia and paradoxical CNS acidosis without benefit. Phosphate: replace only for severe hypophosphataemia with cardiac, respiratory or muscle compromise (20–30 mmol potassium phosphate).
        </Callout>
      </Section>

      <Section id="potassium" lead="Total-body potassium is depleted by 3–6 mmol/kg even when the serum value is normal or high. Insulin and correction of acidosis drive K⁺ into cells — fast.">
        <PotassiumTool />
      </Section>

      <Section id="resolution" lead="Resolution is about ketones and acid–base, not glucose. Then overlap SC insulin so ketogenesis cannot restart.">
        <ResolutionTool />
        <Callout kind="pitfall" title="Two outdated resolution markers" refs={['dka2024']}>
          The anion gap (distorted by chloride from saline) and urine ketones (strips detect acetoacetate, which rises as β-OHB clears) are no longer used. A low bicarbonate with normal β-OHB and pH ≥ 7.3 is usually hyperchloraemic acidosis — it resolves without insulin.
        </Callout>
      </Section>

      <Section id="hhs" lead="HHS develops over days and kills through dehydration, thrombosis and neurological injury from correcting too fast. The targets are speed limits.">
        <KeyNumbers
          items={[
            { value: '≤ 90–120', label: 'mg/dL/h glucose fall', tone: 'warn' },
            { value: '3–8', label: 'mOsm/kg/h fall in osmolality', tone: 'warn' },
            { value: '≤ 10', label: 'mmol/L Na⁺ fall per 24 h', tone: 'warn' },
            { value: '8–10 h', label: 'usual time to resolve hyperglycaemia' },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Card title="Do">
            <BulletList
              items={[
                'Isotonic fluid first — fluids alone lower glucose substantially',
                'Insulin 0.05 U/kg/h; many units start it only when glucose stops falling with fluids (start at once if β-OHB is raised)',
                'Measure effective osmolality (2 Na⁺ + glucose/18) every 1–2 h early on',
                'Dextrose once glucose < 250 mg/dL',
                'Prophylactic LMWH, pressure-area and foot care',
              ]}
            />
          </Card>
          <Card title="Expect">
            <BulletList
              items={[
                'Na⁺ rises as glucose falls (water moves back into cells) — acceptable while osmolality falls',
                'Switch to 0.45% saline only if osmolality stops falling despite adequate positive fluid balance',
                'Resolution: osmolality < 300, glucose < 250, urine output > 0.5 mL/kg/h, cognition recovered',
                'Mortality and AKI are higher than in DKA; many patients leave on insulin',
              ]}
            />
          </Card>
        </div>
        <p className="text-xs text-slate-500">
          <Cite ids={['dka2024']} />
        </p>
      </Section>

      <Section id="special" lead="The same physiology, different traps.">
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="danger" title="SGLT2 inhibitors" refs={['dka2024', 'ada2026s16']}>
            Euglycaemic DKA after surgery, fasting, acute illness or insulin dose cuts. Check ketones in anyone unwell on an SGLT2 inhibitor; hold the drug 3–4 days before planned surgery and during illness.
          </Callout>
          <Callout kind="info" title="Children" refs={['ispad2022', 'pecarn2018']}>
            Use paediatric protocols. In PECARN FLUID (1,389 episodes) neither fast vs slow rehydration nor 0.9% vs 0.45% saline changed neurological outcomes; clinically apparent brain injury occurred in 0.9%. Avoid insulin boluses and bicarbonate.
          </Callout>
          <Callout kind="pitfall" title="Older adults, heart failure, ESKD" refs={['dka2024']}>
            250 mL fluid boluses with frequent reassessment. In ESKD the deficit is small, potassium may be high, and insulin alone often corrects glucose.
          </Callout>
          <Callout kind="evidence" title="Cerebral oedema in adults" refs={['dka2024']}>
            Rare (&lt; 0.1% of crises) but ~30% mortality. Suspect with headache, falling GCS or bradycardia during treatment; give mannitol or hypertonic saline and image.
          </Callout>
        </div>
      </Section>

      <Section id="pitfalls">
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ['Stopping insulin when glucose normalises', 'Glucose falls in hours, ketones in a day. Add dextrose instead.'],
            ['Starting insulin before checking K⁺', 'Insulin at K⁺ < 3.5 can cause arrhythmia and respiratory arrest.'],
            ['Trusting urine ketones', 'They miss β-OHB early and stay positive after resolution.'],
            ['No basal insulin overlap', 'IV insulin stops working within minutes — give SC basal 1–2 h before stopping.'],
            ['Missing euglycaemic DKA', 'Normal glucose + unwell + SGLT2 inhibitor = check ketones and gas.'],
            ['Correcting HHS too fast', 'Speed limits apply: glucose, osmolality and sodium.'],
            ['Forgetting the trigger', 'MI, sepsis, pancreatitis and insulin pump failure hide behind DKA.'],
            ['Discharge without a plan', 'Sick-day rules, ketone meter, insulin access, follow-up within 1–2 weeks.'],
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
