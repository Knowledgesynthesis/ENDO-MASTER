import { useState } from 'react';
import { ModuleShell, Section } from '../../components/module/ModuleShell';
import { CompareTable, KeyNumbers, Steps } from '../../components/module/content';
import { BulletList, Callout, Card, Cite, ResultBox, Toggle, cx, type Tone } from '../../components/ui/primitives';
import { Lt4Tool, MethimazoleStartTool, TftMapTool, TiradsTool } from '../../components/tools/ThyroidTools';
import { AxisSimulator } from '../../components/viz/AxisSimulator';
import { DecisionTree } from '../../components/viz/DecisionTree';
import { THYROID_AXIS } from '../../data/axes';
import { THYROTOXICOSIS_TREE } from '../../data/trees';

/* ------------------------------------------------------------------ */
/* Subclinical hypothyroidism: should this TSH be treated?             */
/* ------------------------------------------------------------------ */

const TSH_BANDS: { from: number; to: number; cls: string; label: string }[] = [
  { from: 0, to: 4.5, cls: 'bg-emerald-300 dark:bg-emerald-800', label: 'normal' },
  { from: 4.5, to: 10, cls: 'bg-sky-300 dark:bg-sky-800', label: 'no tablets' },
  { from: 10, to: 20, cls: 'bg-amber-300 dark:bg-amber-700', label: 'individualise' },
  { from: 20, to: 30, cls: 'bg-rose-400 dark:bg-rose-700', label: 'treat' },
];

function SubclinicalTsh() {
  const [tsh, setTsh] = useState(7.5);
  const [young, setYoung] = useState(false);
  const [preg, setPreg] = useState(false);
  let tone: Tone;
  let title: string;
  let body: string;
  if (preg) {
    tone = 'info';
    title = 'Pregnancy or planning pregnancy: different rules';
    body = 'See the pregnancy section — TSH > 10 is treated; milder rises depend on the trimester (ATA 2026).';
  } else if (tsh <= 4.5) {
    tone = 'ok';
    title = 'Within the usual reference range';
    body = 'No treatment. Use your laboratory’s range.';
  } else if (tsh < 10) {
    tone = 'info';
    title = 'Mild subclinical hypothyroidism — no levothyroxine for most adults';
    body = 'Repeat TSH with FT4 in 2–3 months: transient rises (recovery from illness, assay variation) are common. Randomised data show no benefit for symptoms or tiredness.';
  } else if (tsh < 20) {
    tone = 'warn';
    title = 'TSH 10–20 — individualise';
    body = 'Benefit remains unproven and the BMJ recommendation still advises against routine treatment. Many clinicians treat a persistent TSH ≥ 10, especially in younger or symptomatic patients.';
  } else {
    tone = 'danger';
    title = 'TSH ≥ 20 — treat';
    body = 'Outside the evidence against treatment; progression to overt hypothyroidism is likely.';
  }
  const pct = (v: number) => `${(Math.min(v, 30) / 30) * 100}%`;
  return (
    <Card title="Raised TSH, normal FT4: treat or not?">
      <label htmlFor="tsh-slider" className="label">
        TSH {tsh.toFixed(1)} mU/L (confirmed, FT4 normal)
      </label>
      <input id="tsh-slider" type="range" min={0.5} max={30} step={0.5} value={tsh} onChange={(e) => setTsh(Number(e.target.value))} className="w-full accent-brand-600" />
      <div className="relative mt-2 h-5 overflow-hidden rounded-full" role="img" aria-label={`TSH ${tsh} on a 0–30 mU/L scale`}>
        {TSH_BANDS.map((b) => (
          <div key={b.label} className={cx('absolute inset-y-0', b.cls)} style={{ left: pct(b.from), width: `calc(${pct(b.to)} - ${pct(b.from)})` }} />
        ))}
        <div className="absolute inset-y-0 w-1 -translate-x-1/2 bg-slate-950 transition-all dark:bg-white" style={{ left: pct(tsh) }} />
      </div>
      <div className="relative mt-1 h-4 text-[0.65rem] text-slate-500">
        {TSH_BANDS.map((b) => (
          <span key={b.label} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `calc((${pct(b.from)} + ${pct(b.to)}) / 2)` }}>
            {b.label}
          </span>
        ))}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Toggle label="Age ≤ 30 or severe symptoms" checked={young} onChange={setYoung} />
        <Toggle label="Pregnant or trying to conceive" checked={preg} onChange={setPreg} />
      </div>
      <div className="mt-4">
        <ResultBox tone={tone} title={title}>
          <p>{body}</p>
          {young && !preg && tsh > 4.5 && tsh < 20 && <p>The BMJ recommendation may not apply to adults ≤ 30 years or with severe symptoms — a monitored trial of levothyroxine is reasonable.</p>}
          <Cite ids={['trust2017', 'bmj2019', 'ata2026preg']} />
        </ResultBox>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Pregnancy physiology: hCG and TSH across gestation (schematic)       */
/* ------------------------------------------------------------------ */

function smoothPath(pts: [number, number][]): string {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function PregnancyCurves() {
  const W = 640;
  const H = 220;
  const pad = { l: 16, r: 16, t: 24, b: 30 };
  const x = (wk: number) => pad.l + (wk / 40) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v) * (H - pad.t - pad.b);
  const hcg: [number, number][] = [[0, 0.02], [4, 0.08], [6, 0.4], [8, 0.82], [10, 1], [12, 0.86], [14, 0.55], [17, 0.3], [20, 0.22], [30, 0.2], [40, 0.22]].map(([w, v]) => [x(w), y(v)]);
  const tsh: [number, number][] = [[0, 0.55], [5, 0.5], [8, 0.36], [10, 0.28], [12, 0.31], [16, 0.42], [20, 0.5], [30, 0.55], [40, 0.57]].map(([w, v]) => [x(w), y(v)]);
  return (
    <figure className="card">
      <figcaption className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Why the first trimester is different (schematic)</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="hCG peaks at about 10 weeks and TSH falls as a mirror image; the fetus depends on maternal T4 until about 18–20 weeks">
        <rect x={x(6)} y={pad.t} width={x(10) - x(6)} height={H - pad.t - pad.b} className="fill-rose-500/10" />
        <text x={x(8)} y={pad.t - 8} textAnchor="middle" className="fill-rose-600 text-[10px] font-semibold dark:fill-rose-400">
          methimazole embryopathy window
        </text>
        <rect x={x(0)} y={H - pad.b + 4} width={x(19) - x(0)} height={6} rx={3} className="fill-amber-400" />
        <rect x={x(19)} y={H - pad.b + 4} width={x(40) - x(19)} height={6} rx={3} className="fill-emerald-400" />
        <text x={x(9.5)} y={H - 4} textAnchor="middle" className="fill-slate-600 text-[10px] dark:fill-slate-300">
          fetus relies on maternal T4
        </text>
        <text x={x(29.5)} y={H - 4} textAnchor="middle" className="fill-slate-600 text-[10px] dark:fill-slate-300">
          fetal thyroid secretes T4 (from ~18–20 wk)
        </text>
        <path d={smoothPath(hcg)} fill="none" strokeWidth={3} className="stroke-violet-500" />
        <path d={smoothPath(tsh)} fill="none" strokeWidth={3} className="stroke-sky-500" strokeDasharray="6 4" />
        <text x={x(11)} y={y(1) + 4} className="fill-violet-600 text-[11px] font-bold dark:fill-violet-300">
          hCG (weak TSH-receptor agonist)
        </text>
        <text x={x(11)} y={y(0.28) + 16} className="fill-sky-600 text-[11px] font-bold dark:fill-sky-300">
          TSH dips
        </text>
        {[0, 10, 20, 30, 40].map((w) => (
          <text key={w} x={x(w)} y={H - pad.b - 4} textAnchor="middle" className="fill-slate-400 text-[9px]">
            {w} wk
          </text>
        ))}
      </svg>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        A low TSH at 8–12 weeks is often hCG, not Graves disease: look for TRAb, goitre, orbitopathy and T3 before treating. Hyperemesis amplifies the effect.
      </p>
    </figure>
  );
}

export default function Thyroid() {
  return (
    <ModuleShell id="thyroid">
      <Section id="axis" lead="Pick a disease and watch the axis respond. The rule that solves most TFT puzzles: TSH moves opposite to FT4 when the pituitary is intact — and is useless when it is not.">
        <AxisSimulator config={THYROID_AXIS} />
      </Section>

      <Section id="tft-map" lead="Drag the point or type values. Every zone is generated from the same logic that produces the interpretation, so what you see is what the rules say.">
        <TftMapTool />
        <Callout kind="pearl" title="Three rules that prevent most errors">
          <BulletList
            items={[
              'Low TSH + normal FT4: measure T3 before calling it subclinical.',
              'Low or normal TSH + low FT4: think pituitary — check cortisol before giving levothyroxine.',
              'Normal or high TSH + high FT4: exclude assay interference before thinking of rare diseases.',
            ]}
          />
        </Callout>
      </Section>

      <Section id="hypo" lead="Treat overt hypothyroidism with levothyroxine. Most people with a mildly raised TSH need a repeat test, not a prescription.">
        <div className="grid gap-5 lg:grid-cols-2">
          <SubclinicalTsh />
          <Lt4Tool />
        </div>
        <KeyNumbers
          items={[
            { value: '1.6 µg/kg', label: 'daily full replacement dose (lower start if older or cardiac)' },
            { value: '6–8 wk', label: 'to steady state — recheck TSH after every change' },
            { value: '737', label: 'adults ≥ 65 in TRUST: no symptom benefit with TSH 4.6–19.9', tone: 'info' },
            { value: '> 20', label: 'TSH above which the BMJ advice against treatment does not apply', tone: 'warn' },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="evidence" title="Subclinical hypothyroidism" refs={['trust2017', 'bmj2019']}>
            TRUST randomised 737 adults ≥ 65 to levothyroxine or placebo: no difference in hypothyroid symptoms or tiredness at 1 year. A BMJ guideline based on 21 trials (2,192 participants) makes a strong recommendation against thyroid hormone for adults with subclinical hypothyroidism — except TSH &gt; 20 or trying to conceive.
          </Callout>
          <Callout kind="pitfall" title="Over-replacement" refs={['ata2014']}>
            A suppressed TSH on levothyroxine raises the risk of atrial fibrillation and bone loss, especially in older adults. Routine levothyroxine + liothyronine combination therapy is not recommended.
          </Callout>
        </div>
      </Section>

      <Section id="hyper" lead="Thyrotoxicosis is too much hormone; hyperthyroidism is a gland making too much. The distinction decides whether thionamides can work.">
        <DecisionTree tree={THYROTOXICOSIS_TREE} />
        <CompareTable
          caption="Causes of thyrotoxicosis at a glance"
          columns={['Graves', 'Toxic nodule(s)', 'Thyroiditis', 'Exogenous hormone']}
          rows={[
            { label: 'Radioiodine uptake', cells: ['High, diffuse', 'High, focal', 'Near zero', 'Near zero'] },
            { label: 'TRAb', cells: ['Positive', 'Negative', 'Negative', 'Negative'] },
            { label: 'Thyroglobulin', cells: ['High', 'High', 'High', 'Suppressed'] },
            { label: 'T3 : T4 ratio', cells: ['Often > 20 (ng/µg)', 'Often > 20', '< 20', 'Depends on the preparation'] },
            { label: 'Course', cells: ['Persists; may remit', 'Persists', 'Self-limited, often a hypothyroid phase', 'Ends when intake stops'] },
            { label: 'Treatment', cells: ['Methimazole, radioiodine or surgery', 'Radioiodine or surgery', 'β-blocker; NSAID or prednisolone if painful', 'Stop or reduce'] },
          ]}
        />
        <p className="text-xs text-slate-500">
          <Cite ids={['ata2016']} />
        </p>
      </Section>

      <Section id="graves" lead="Three good options. Choose with the patient — then look after the eyes, whichever you pick.">
        <CompareTable
          caption="Graves disease: methimazole vs radioiodine vs surgery"
          columns={['Methimazole', 'Radioiodine', 'Thyroidectomy']}
          rows={[
            { label: 'Outcome', cells: ['Remission after 12–18 months in a minority (US ~20–30%); relapse common', 'Hypothyroidism is the usual end-point — lifelong levothyroxine', 'Immediate cure; lifelong levothyroxine'] },
            { label: 'Favours', cells: ['Mild disease, small goitre, low TRAb; long-term low-dose therapy is an option', 'Relapse after drugs; high surgical risk', 'Large or compressive goitre, suspicious nodule, active orbitopathy, pregnancy planned within 6 months'] },
            { label: 'Avoid', cells: ['Previous agranulocytosis or drug hepatotoxicity', 'Pregnancy, breastfeeding, active moderate-to-severe orbitopathy', 'High operative risk; no high-volume surgeon'] },
            { label: 'Main risks', cells: ['Rash, agranulocytosis, hepatotoxicity (worse with PTU)', 'Orbitopathy flare (smokers, high TRAb)', 'Hypoparathyroidism, recurrent laryngeal nerve injury'] },
          ]}
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <MethimazoleStartTool />
          <div className="space-y-4">
            <Callout kind="danger" title="Orbitopathy" refs={['eugogo2021', 'douglas2020', 'ata2016']}>
              Stop smoking — it worsens orbitopathy and blunts treatment. Moderate-to-severe active disease: IV methylprednisolone 4.5 g over 12 weekly infusions plus mycophenolate first-line; teprotumumab is a second-line option (OPTIC proptosis response 83% vs 10%). Avoid radioiodine in active moderate-to-severe disease; give prednisone cover if mild active disease with risk factors.
            </Callout>
            <Callout kind="pearl" title="Before stopping methimazole" refs={['ata2016']}>
              Measure TRAb: a normal value predicts remission; a raised one predicts relapse. After stopping, check TFTs every 1–3 months for 6–12 months — relapse is most common in the first year.
            </Callout>
          </div>
        </div>
      </Section>

      <Section id="pregnancy" lead="The 2026 ATA guideline treats less and screens fewer women than 2017. Maternal T4 builds the fetal brain until the fetal thyroid takes over around mid-gestation.">
        <PregnancyCurves />
        <CompareTable
          caption="ATA 2026: what to do"
          columns={['Do', 'Monitor']}
          rows={[
            { label: 'Hypothyroid on levothyroxine', cells: ['Increase 20–30% at the positive test (double dose two days a week); ~50% more may be needed by week 20', 'Every 4 weeks to mid-gestation and near 30 weeks; target TSH 0.5–2.5 mU/L; pre-pregnancy dose after delivery, check at 6 weeks'] },
            { label: 'TSH > 10, not treated', cells: ['Levothyroxine', 'As above'] },
            { label: 'Mild subclinical, 1st trimester', cells: ['Confirm within 3 weeks; levothyroxine can be considered', 'Every 4 weeks if treated; trial off after delivery'] },
            { label: 'Mild subclinical, later', cells: ['No levothyroxine', 'TSH every 4–6 weeks'] },
            { label: 'Euthyroid, TPO-positive', cells: ['No levothyroxine, even with miscarriage or infertility (TABLET)', 'TSH every 3–6 months before conception and at a positive test'] },
            { label: 'Graves on antithyroid drug', cells: ['PTU from before conception and in the 1st trimester, lowest effective dose; stable low-dose patients may stop', 'TFTs every 2–4 weeks in the first half, 4–8 weeks after week 20; FT4 in the upper part of, or just above, the reference range'] },
            { label: 'Any history of Graves', cells: ['TRAb in the 1st trimester (even after surgery or radioiodine)', 'If > 3× upper limit: repeat at ~18–22 weeks; fetal ultrasound for goitre and tachycardia'] },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="info" title="Who to test (targeted, not universal)" refs={['ata2026preg', 'athanasiadou2026']}>
            Thyroid disease, surgery, radioiodine or antibodies; other autoimmune disease (type 1 diabetes, Addison disease, pernicious anaemia, vitiligo); ≥ 2 miscarriages or infertility; Down or Turner syndrome; amiodarone, lithium, antiepileptics or immunotherapy; head–neck irradiation; iodine-deficient area; family history of autoimmune thyroid disease. No lab range: use a TSH upper limit of 4.0 mU/L.
          </Callout>
          <Callout kind="pitfall" title="Not in pregnancy" refs={['ata2026preg']}>
            Liothyronine or desiccated thyroid (the fetal brain needs maternal T4); radioiodine (and avoid pregnancy for 6 months after it); iodine supplements above 500 µg/day. Postpartum thyroiditis: β-blocker for the thyrotoxic phase, levothyroxine for the hypothyroid phase.
          </Callout>
        </div>
        <Callout kind="evidence" title="TABLET: why antibodies alone are no longer treated" refs={['tablet2019']}>
          952 euthyroid TPO-positive women with miscarriage or infertility were randomised to levothyroxine 50 µg or placebo before conception: live births 37.4% vs 37.9%, with no difference in miscarriage or preterm birth.
        </Callout>
      </Section>

      <Section id="nodules" lead="Check TSH first; then let the ultrasound features and size decide who needs a needle.">
        <Steps
          items={[
            { when: 'Step 1', title: 'TSH', body: 'Low → radionuclide scan: a hot (autonomous) nodule is almost never malignant and is treated as hyperthyroidism. Normal or high → ultrasound.' },
            { when: 'Step 2', title: 'Ultrasound → TI-RADS', body: 'Score five features; the level sets the size for FNA or surveillance (tool below).', refs: ['tirads2017'] },
            { when: 'Step 3', title: 'Cytology (Bethesda)', body: 'Benign → follow. Non-diagnostic → repeat. Indeterminate → repeat FNA, molecular testing or diagnostic lobectomy. Suspicious or malignant → surgical referral.' },
          ]}
        />
        <TiradsTool />
      </Section>

      <Section id="interference" lead="When TFTs do not fit the patient, suspect the test or a drug before a rare disease.">
        <CompareTable
          caption="Artefacts and drug effects"
          columns={['Effect', 'Clue', 'What to do']}
          rows={[
            { label: 'Biotin (high dose, e.g. 10 mg/day)', cells: ['TSH falsely low, FT4/FT3/TRAb falsely high — mimics Graves', 'Supplement for hair or nails; patient well', 'Stop ≥ 2 days and repeat, or use a non-biotin assay'] },
            { label: 'Heterophile antibodies', cells: ['Usually falsely high TSH', 'Discordant with FT4 and the clinical picture', 'Repeat on another platform, blocking tubes, dilution'] },
            { label: 'Macro-TSH', cells: ['Falsely high TSH', 'High TSH, normal FT4, no symptoms', 'PEG precipitation'] },
            { label: 'Heparin (incl. flushes)', cells: ['FT4 falsely high in vitro', 'Inpatient sample', 'Sample before heparin'] },
            { label: 'Oestrogen, pregnancy', cells: ['Total T4 up (TBG); FT4 normal', 'Hypothyroid patients need more levothyroxine', 'Use FT4/TSH; adjust dose'] },
            { label: 'Glucocorticoids, dopamine, somatostatin analogues', cells: ['TSH suppressed', 'Acutely ill or ICU', 'Repeat after recovery'] },
            { label: 'Amiodarone', cells: ['Hypo- or thyrotoxicosis', 'Type 1 (iodine-driven synthesis) vs type 2 (destructive)', 'Type 1: thionamide; type 2: glucocorticoid'] },
            { label: 'Lithium, checkpoint inhibitors', cells: ['Hypothyroidism; thyroiditis', 'Thyrotoxic phase then hypothyroid (ICI)', 'Monitor TSH; treat phases'] },
            { label: 'PPIs, calcium, iron, sequestrants', cells: ['Less levothyroxine absorbed', 'TSH rises on a stable dose', 'Separate by ≥ 4 h'] },
          ]}
        />
        <Callout kind="evidence" title="Biotin is common and invisible" refs={['li2017']}>
          In healthy adults taking 10 mg/day, 9 of 23 biotinylated immunoassays gave clinically misleading results — including TSH, FT4, FT3 and TRAb. Ask every patient about supplements before acting on an unexpected result.
        </Callout>
      </Section>
    </ModuleShell>
  );
}
