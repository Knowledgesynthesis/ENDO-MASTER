import { useState } from 'react';
import { ModuleShell, Section } from '../../components/module/ModuleShell';
import { CompareTable, FlowArrow, FlowNode, FlowRow, KeyNumbers, Steps } from '../../components/module/content';
import { Badge, Callout, Cite, cx, Segmented, Toggle, type Tone } from '../../components/ui/primitives';
import { HypoPanelTool } from '../../components/tools/LabTools';
import { DecisionTree } from '../../components/viz/DecisionTree';
import { HYPO_TREATMENT_TREE } from '../../data/trees';
import { hypoglycemiaLevel } from '../../lib/clinical/hypoglycemia';

/* ------------------------------------------------------------------ */
/* The body's defences against a falling glucose                        */
/* ------------------------------------------------------------------ */

type Mode = 'healthy' | 't1d' | 'haaf';

interface Defence {
  id: string;
  label: string;
  detail: string;
  /** Glucose (mg/dL) at which the response starts; null when it is lost. */
  at: Record<Mode, number | null>;
  lost?: string;
}

const DEFENCES: Defence[] = [
  { id: 'insulin', label: 'Insulin secretion falls', detail: 'First defence: less insulin lets the liver release glucose.', at: { healthy: 82, t1d: null, haaf: null }, lost: 'Insulin comes from the injection and cannot fall' },
  { id: 'glucagon', label: 'Glucagon rises', detail: 'Second defence: glycogen breakdown within minutes.', at: { healthy: 68, t1d: null, haaf: null }, lost: 'Lost early in insulin-deficient diabetes' },
  { id: 'adrenaline', label: 'Adrenaline rises', detail: 'Third defence — the critical one once glucagon is gone.', at: { healthy: 67, t1d: 60, haaf: 50 } },
  { id: 'symptoms', label: 'Warning symptoms', detail: 'Tremor, sweating, hunger, palpitations: the cue to eat.', at: { healthy: 55, t1d: 52, haaf: 42 } },
  { id: 'cognition', label: 'Thinking fails', detail: 'Confusion, odd behaviour, then seizure or coma as glucose falls further.', at: { healthy: 50, t1d: 50, haaf: 50 } },
];

const MODE_TEXT: Record<Mode, string> = {
  healthy: 'Defences fire in order, each at a higher glucose than the brain needs: insulin falls, glucagon and adrenaline rise, and symptoms prompt eating well before thinking fails.',
  t1d: 'Insulin cannot fall and glucagon no longer responds. Adrenaline is left alone — and its response is weaker and later.',
  haaf: 'Recent hypoglycaemia shifts the adrenaline and symptom thresholds lower still. Thinking fails before any warning: impaired awareness. Several weeks of strict avoidance can reverse it.',
};

function DefenceLadder() {
  const [mode, setMode] = useState<Mode>('healthy');
  const [g, setG] = useState(58);
  const top = 100;
  const bottom = 30;
  const H = 300;
  const yPct = (v: number) => ((top - v) / (top - bottom)) * 100;
  const level = hypoglycemiaLevel(g, false);
  const thinking = DEFENCES.find((d) => d.id === 'cognition')!.at[mode]!;
  const warning = DEFENCES.find((d) => d.id === 'symptoms')!.at[mode]!;
  const unaware = g <= thinking && g > warning;
  // Thresholds can coincide (glucagon 68 / adrenaline 67; adrenaline and thinking both 50 after recent lows):
  // keep labels at least GAP px apart, top to bottom, and inside the scale.
  const GAP = 24;
  const labels = DEFENCES.flatMap((d) => (d.at[mode] == null ? [] : [{ d, at: d.at[mode]!, want: (yPct(d.at[mode]!) / 100) * H, pos: 0 }])).sort((a, b) => b.at - a.at);
  labels.forEach((l, i) => (l.pos = i === 0 ? Math.max(l.want, 11) : Math.max(l.want, labels[i - 1].pos + GAP)));
  for (let i = labels.length - 1; i >= 0; i--) labels[i].pos = Math.min(labels[i].pos, i === labels.length - 1 ? H - 11 : labels[i + 1].pos - GAP);
  return (
    <div className="card">
      <Segmented
        label="Who"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'healthy', label: 'Healthy' },
          { value: 't1d', label: 'Long-standing type 1 diabetes' },
          { value: 'haaf', label: '+ recent hypoglycaemia' },
        ]}
      />
      <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex gap-3">
          <div className="relative w-16 shrink-0 rounded-xl bg-gradient-to-b from-emerald-200 via-amber-200 to-rose-300 dark:from-emerald-900/60 dark:via-amber-900/50 dark:to-rose-900/60" style={{ height: H }} role="img" aria-label={`Glucose ${g} mg/dL`}>
            {[100, 90, 80, 70, 60, 54, 40, 30].map((t) => (
              <span key={t} className="absolute -translate-y-1/2 pl-1 text-[0.65rem] font-semibold text-slate-700 tabular-nums dark:text-slate-200" style={{ top: `${yPct(t)}%` }}>
                {t}
              </span>
            ))}
            <div className="absolute left-0 right-0 h-1 -translate-y-1/2 bg-slate-900 transition-all dark:bg-white" style={{ top: `${yPct(g)}%` }} />
          </div>
          <div className="relative min-w-0 flex-1" style={{ height: H }}>
            {/* Leader lines run from the true threshold to its label, which may be nudged to avoid a neighbour. */}
            <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              {labels.map(({ d, at, want, pos }) => (
                <path key={d.id} d={`M0 ${want} H10 L22 ${pos} H28`} fill="none" strokeWidth={2} className={cx('transition-all', g <= at ? 'stroke-brand-600' : 'stroke-slate-300 dark:stroke-slate-600')} />
              ))}
            </svg>
            {labels.map(({ d, at, pos }) => (
              <span
                key={d.id}
                className={cx('absolute left-7 -translate-y-1/2 rounded-md px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap transition-all', g <= at ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-800')}
                style={{ top: pos }}
              >
                {d.label} · {at}
              </span>
            ))}
          </div>
        </div>
        <div className="space-y-3" aria-live="polite">
          <label htmlFor="glu-slider" className="label">
            Glucose: {g} mg/dL ({(g / 18).toFixed(1)} mmol/L)
          </label>
          <input id="glu-slider" type="range" min={30} max={100} step={1} value={g} onChange={(e) => setG(Number(e.target.value))} className="w-full accent-brand-600" />
          <div className="flex flex-wrap gap-2">
            <Badge tone={level === 0 ? 'ok' : level === 1 ? 'warn' : 'danger'}>{level === 0 ? 'Not hypoglycaemia' : `ADA level ${level}`}</Badge>
            {unaware && <Badge tone="danger">Confused with no warning</Badge>}
          </div>
          <ul className="space-y-1.5 text-sm">
            {DEFENCES.map((d) => {
              const at = d.at[mode];
              const state = at == null ? 'lost' : g <= at ? 'on' : 'off';
              return (
                <li key={d.id} className="flex items-start gap-2">
                  <span className={cx('mt-1 h-2.5 w-2.5 shrink-0 rounded-full', state === 'on' ? 'bg-brand-600' : state === 'lost' ? 'bg-rose-500' : 'bg-slate-300 dark:bg-slate-600')} />
                  <span>
                    <strong className={cx(state === 'lost' && 'line-through decoration-rose-500')}>{d.label}</strong>
                    <span className="text-slate-600 dark:text-slate-400"> — {state === 'lost' ? d.lost : d.detail}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{MODE_TEXT[mode]}</p>
          <p className="text-xs text-slate-500">
            Healthy thresholds are approximate; the shifts in diabetes are schematic. <Cite ids={['cryer2009', 'mccall2023']} />
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Risk audit: who needs what                                           */
/* ------------------------------------------------------------------ */

const RISKS: { id: string; label: string }[] = [
  { id: 'insulin', label: 'Insulin' },
  { id: 'su', label: 'Sulfonylurea or glinide' },
  { id: 't1dMdi', label: 'Type 1 diabetes on injections' },
  { id: 'severe', label: 'A level 3 (severe) event' },
  { id: 'unaware', label: 'Impaired awareness' },
  { id: 'ckd', label: 'Chronic kidney disease' },
  { id: 'older', label: 'Older, frail or cognitively impaired' },
  { id: 'lifestyle', label: 'Alcohol, irregular meals or food insecurity' },
  { id: 'inpatient', label: 'In hospital' },
];

interface Action {
  id: string;
  title: string;
  body: string;
  strength: 'Strong' | 'Conditional' | 'Standard of care';
  tone: Tone;
  refs: string[];
  when: (r: Record<string, boolean>) => boolean;
}

const highRisk = (r: Record<string, boolean>) => (r.insulin || r.su) && (r.severe || r.unaware || r.ckd || r.older || r.lifestyle);

const ACTIONS: Action[] = [
  { id: 'cgm-t1', title: 'Real-time CGM with alerts', body: 'For type 1 diabetes on multiple daily injections.', strength: 'Strong', tone: 'ok', refs: ['mccall2023'], when: (r) => r.t1dMdi },
  { id: 'aid', title: 'Automated insulin delivery', body: 'Algorithm-driven pump for type 1 diabetes.', strength: 'Conditional', tone: 'ok', refs: ['mccall2023'], when: (r) => r.t1dMdi },
  { id: 'cgm-t2', title: 'CGM for high-risk type 2 diabetes', body: 'Outpatients on insulin or sulfonylureas with another risk factor.', strength: 'Conditional', tone: 'ok', refs: ['mccall2023'], when: (r) => !r.t1dMdi && highRisk(r) },
  { id: 'glucagon', title: 'Prescribe ready-to-use glucagon', body: 'Nasal, ready-to-use injection or dasiglucagon rather than reconstitution kits; teach family or carers.', strength: 'Strong', tone: 'warn', refs: ['mccall2023', 'ada2026s6'], when: (r) => r.insulin || r.t1dMdi || r.severe || r.unaware },
  { id: 'education', title: 'Structured education', body: 'Dose adjustment for food, exercise, alcohol and illness; recognising and treating lows.', strength: 'Strong', tone: 'ok', refs: ['mccall2023'], when: (r) => highRisk(r) || r.t1dMdi },
  { id: 'analogues', title: 'Analogue insulins', body: 'Long- and rapid-acting analogues over NPH and regular insulin.', strength: 'Conditional', tone: 'ok', refs: ['mccall2023'], when: (r) => r.insulin || r.t1dMdi },
  { id: 'avoid', title: 'Raise targets and avoid every low for weeks', body: 'After a level 3 event or with impaired awareness: relax glycaemic goals for at least several weeks to restore warning symptoms, and re-evaluate the regimen.', strength: 'Standard of care', tone: 'danger', refs: ['ada2026s6'], when: (r) => r.severe || r.unaware },
  { id: 'deescalate', title: 'De-escalate', body: 'Stop or reduce the sulfonylurea; choose agents that do not cause hypoglycaemia; simplify insulin in frail or older adults.', strength: 'Standard of care', tone: 'warn', refs: ['ada2026s6'], when: (r) => r.su || (r.insulin && (r.older || r.ckd)) },
  { id: 'inpatient', title: 'Hospital glycaemic programme', body: 'EHR-driven identification of high-risk inpatients; CGM can be started or continued in selected patients.', strength: 'Strong', tone: 'info', refs: ['mccall2023', 'ada2026s16'], when: (r) => r.inpatient },
];

function RiskAudit() {
  const [r, setR] = useState<Record<string, boolean>>({ insulin: true, su: false, t1dMdi: false, severe: false, unaware: true, ckd: false, older: true, lifestyle: false, inpatient: false });
  const actions = ACTIONS.filter((a) => a.when(r));
  return (
    <div className="card">
      <div className="grid gap-5 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <div className="label">Tick what applies</div>
          <div className="space-y-1">
            {RISKS.map((k) => (
              <Toggle key={k.id} label={k.label} checked={!!r[k.id]} onChange={(v) => setR((x) => ({ ...x, [k.id]: v }))} />
            ))}
          </div>
        </div>
        <div className="space-y-2" aria-live="polite">
          {actions.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">No drug that causes hypoglycaemia and no risk factor ticked: routine care.</p>
          ) : (
            actions.map((a) => (
              <div key={a.id} className={cx('rounded-xl border-l-4 p-3', a.tone === 'danger' ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30' : a.tone === 'warn' ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30' : a.tone === 'info' ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/30' : 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30')}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{a.title}</span>
                  <span className="text-[0.65rem] font-semibold uppercase tracking-wide text-slate-500">{a.strength}</span>
                </div>
                <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">{a.body}</p>
                <Cite ids={a.refs} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export default function Hypoglycemia() {
  return (
    <ModuleShell id="hypoglycemia">
      <Section id="levels" lead="The brain cannot make or store glucose, so the body defends it in layers. Lower the glucose and see which defences fire — then remove them, as diabetes does.">
        <KeyNumbers
          items={[
            { value: '< 70', label: 'mg/dL (3.9 mmol/L): level 1 — act on it', tone: 'warn' },
            { value: '< 54', label: 'mg/dL (3.0 mmol/L): level 2 — clinically significant', tone: 'danger' },
            { value: 'Level 3', label: 'any glucose: needs someone else to treat it', tone: 'danger' },
            { value: '< 55', label: 'mg/dL with symptoms: threshold for work-up without diabetes' },
          ]}
        />
        <DefenceLadder />
      </Section>

      <Section id="treat" lead="Fast carbohydrate if the person can swallow; glucagon or IV glucose if not. Then find out why.">
        <DecisionTree tree={HYPO_TREATMENT_TREE} />
        <KeyNumbers
          items={[
            { value: '15–20 g', label: 'glucose by mouth, then recheck', tone: 'ok' },
            { value: '15 min', label: 'recheck interval; repeat if still below 70 mg/dL' },
            { value: '3 mg', label: 'nasal glucagon (or 1 mg SC/IM, dasiglucagon 0.6 mg SC)', tone: 'warn' },
            { value: 'Hours', label: 'risk of recurrence after a sulfonylurea or long-acting insulin', tone: 'danger' },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pitfall" title="Chocolate is a poor rescue" refs={['ada2026s6']}>
            Fat slows glucose absorption and prolongs the rise; protein does not prevent the next low. Use glucose tablets, gel or a sugary drink.
          </Callout>
          <Callout kind="pitfall" title="Sulfonylurea lows come back" refs={['ada2026s6']}>
            Sulfonylureas — long-acting ones such as glyburide (glibenclamide) and any of them in kidney disease — cause prolonged hypoglycaemia. Observe for recurrence after treating, and admit after an overdose.
          </Callout>
        </div>
      </Section>

      <Section id="prevent" lead="Every episode is a signal to change something. Tick the risk factors to build the plan.">
        <RiskAudit />
        <Steps
          items={[
            { title: 'Ask at every visit', body: 'Frequency, severity, timing and awareness of lows; download meter or CGM data. Level 3 events are often not volunteered.', refs: ['ada2026s6'] },
            { title: 'Find the pattern', body: 'Overnight lows: basal or evening sulfonylurea too high. After exercise: plan dose and carbohydrate changes. After alcohol: lows can come the next morning.', refs: ['mccall2023'] },
            { title: 'Change the regimen, not just the advice', body: 'CGM with alerts, automated insulin delivery, analogue insulins, de-escalation of sulfonylureas — the measures with trial evidence.', tone: 'ok', refs: ['mccall2023'] },
          ]}
        />
      </Section>

      <Section id="nondiabetic" lead="Without diabetes, hypoglycaemia is rare and must be proven before it is explained: Whipple’s triad first, then a blood panel drawn at the moment glucose is low.">
        <FlowRow>
          <FlowNode title="Symptoms" sub="Autonomic or neuroglycopenic" tone="info" />
          <FlowArrow />
          <FlowNode title="Low plasma glucose" sub={'Lab sample < 55 mg/dL (3.0 mmol/L)'} tone="warn" />
          <FlowArrow />
          <FlowNode title="Relief" sub="When glucose is raised" tone="ok" />
        </FlowRow>
        <CompareTable
          caption="Who is it?"
          columns={['Think of']}
          rows={[
            { label: 'Ill or on medication', cells: ['Drugs (insulin, sulfonylureas, alcohol, quinine, pentamidine), critical illness (liver, kidney or heart failure, sepsis, starvation), cortisol deficiency, large non-islet-cell tumours'] },
            { label: 'Seemingly well', cells: ['Endogenous hyperinsulinism (insulinoma, post-bariatric hypoglycaemia), insulin autoimmune hypoglycaemia, accidental, surreptitious or malicious insulin or sulfonylurea'] },
          ]}
        />
        <Steps
          items={[
            { title: 'Catch or provoke an episode', body: 'Fasting symptoms: supervised fast up to 72 h, stopped when plasma glucose falls to 45 mg/dL or below with symptoms. After meals: a mixed-meal test.', refs: ['cryer2009'] },
            { title: 'Draw the panel at the low', body: 'Glucose, insulin, C-peptide, proinsulin, β-hydroxybutyrate and a sulfonylurea/glinide screen; then 1 mg glucagon IV and glucose at 30 min.', refs: ['cryer2009'] },
            { title: 'Interpret, then localise', body: 'Only after endogenous hyperinsulinism is proven: pancreatic CT or MRI, endoscopic ultrasound, GLP-1 receptor imaging, or selective arterial calcium stimulation.', tone: 'ok', refs: ['cryer2009'] },
          ]}
        />
        <HypoPanelTool />
        <CompareTable
          caption="Panel patterns at glucose below 55 mg/dL"
          columns={['Insulin µU/mL', 'C-peptide ng/mL', 'Proinsulin pmol/L', 'β-OHB mmol/L', 'Glucose rise after glucagon', 'Clincher']}
          rows={[
            { label: 'Not insulin-mediated', cells: ['< 3', '< 0.6', '< 5', '> 2.7', '< 25 mg/dL', 'Look for illness, drugs, cortisol deficiency'] },
            { label: 'Insulinoma or other endogenous hyperinsulinism', cells: ['≥ 3', '≥ 0.6', '≥ 5', '≤ 2.7', '≥ 25 mg/dL', 'Secretagogue screen negative'] },
            { label: 'Sulfonylurea or glinide', cells: ['≥ 3', '≥ 0.6', '≥ 5', '≤ 2.7', '≥ 25 mg/dL', 'Secretagogue screen positive'] },
            { label: 'Insulin autoimmune', cells: ['Very high', '≥ 0.6', '≥ 5', '≤ 2.7', '≥ 25 mg/dL', 'Insulin antibodies positive'] },
            { label: 'Injected insulin', cells: ['High', '< 0.6', '< 5', '≤ 2.7', '≥ 25 mg/dL', 'C-peptide suppressed'] },
            { label: 'IGF-2 (non-islet-cell tumour)', cells: ['< 3', '< 0.6', '< 5', '≤ 2.7', '≥ 25 mg/dL', 'IGF-2:IGF-1 ratio above 10'] },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pitfall" title="Never diagnose from a meter" refs={['cryer2009']}>
            Capillary meters are least accurate in the low range. Document hypoglycaemia with a laboratory plasma glucose, drawn with the rest of the panel.
          </Callout>
          <Callout kind="pitfall" title="A normal insulin does not exclude injected analogue" refs={['cryer2009']}>
            Some insulin assays miss analogues. Suppressed C-peptide with low ketones and a brisk glucagon response points to injected analogue or IGF-2 — not to normal physiology.
          </Callout>
        </div>
      </Section>
    </ModuleShell>
  );
}
