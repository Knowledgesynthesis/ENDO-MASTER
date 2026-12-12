import { ModuleShell, Section } from '../../components/module/ModuleShell';
import { CompareTable, FlowArrow, FlowNode, FlowRow, KeyNumbers, Steps } from '../../components/module/content';
import { Callout, Cite } from '../../components/ui/primitives';
import { IncidentalomaTool } from '../../components/tools/AdrenalTools';

export default function AdrenalMasses() {
  return (
    <ModuleShell id="adrenal-masses">
      <Section id="incidentaloma" lead="Every adrenal mass gets two questions answered: is it malignant (imaging decides), and is it secreting hormone (biochemistry decides)? Drag the point across the map and toggle homogeneity.">
        <IncidentalomaTool />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pearl" title="One scan can end the imaging work-up" refs={['fassnacht2023']}>
            A homogeneous mass ≤ 10 HU on unenhanced CT is a lipid-rich adenoma at any size — no follow-up imaging. Everything else goes to a multidisciplinary meeting; only masses &gt; 4 cm that are inhomogeneous or &gt; 20 HU carry enough risk that surgery is the usual choice.
          </Callout>
          <Callout kind="danger" title="Biopsy is almost never the answer" refs={['fassnacht2023']}>
            It cannot distinguish adenoma from carcinoma and can provoke a pheochromocytoma crisis. Consider it only for suspected metastasis when pheochromocytoma has been excluded and the result would change management.
          </Callout>
        </div>
      </Section>

      <Section id="pheo" lead="Biochemistry first, then imaging, then α-blockade, then surgery — and genetics for everyone.">
        <div className="card">
          <FlowRow>
            <FlowNode title="Suspect" sub="paroxysms, resistant BP, mass > 10 HU, hereditary syndrome" />
            <FlowArrow />
            <FlowNode title="Metanephrines" sub="plasma (supine) or 24-h urine" />
            <FlowArrow label="≥ 3× ULN" />
            <FlowNode title="CT to localise" tone="warn" />
            <FlowArrow />
            <FlowNode title="α-blockade 7–14 days" sub="salt and fluids" tone="warn" />
            <FlowArrow />
            <FlowNode title="Surgery" sub="then genetics, lifelong follow-up" tone="ok" />
          </FlowRow>
        </div>
        <KeyNumbers
          items={[
            { value: '≥ 3×', label: 'upper limit, or two metabolites raised: PPGL likely', tone: 'danger' },
            { value: '7–14 d', label: 'α-blockade with liberal salt and fluid before surgery', tone: 'warn' },
            { value: '≥ ⅓', label: 'carry a germline mutation — offer genetic testing to all' },
            { value: 'Yearly', label: 'metanephrines for life after resection (recurrence)' },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pitfall" title="Most borderline results are false positives" refs={['lenders2014']}>
            Seated sampling, tricyclics, SNRIs, MAO inhibitors, levodopa and phenoxybenzamine raise normetanephrine. Repeat supine after 30 min rest (with supine reference ranges) or use urine; image only after biochemical confirmation.
          </Callout>
          <Callout kind="danger" title="Never a β-blocker first" refs={['lenders2014']}>
            Blocking β₂-mediated vasodilatation leaves α-constriction unopposed → hypertensive crisis. Add a β-blocker only after adequate α-blockade, for tachycardia.
          </Callout>
        </div>
        <CompareTable
          caption="Which α-blocker? (PRESCRIPT, n = 134)"
          columns={['Phenoxybenzamine', 'Doxazosin']}
          rows={[
            { label: 'Mechanism', cells: ['Non-selective, irreversible', 'α₁-selective, competitive'] },
            { label: 'Time outside BP target in surgery', cells: ['11.1%', '12.2% (no significant difference)'] },
            { label: 'Haemodynamic instability score', cells: ['38 (lower)', '50 (P = 0.02)'] },
            { label: '30-day cardiovascular complications', cells: ['8.8%', '6.9% (similar)'] },
            { label: 'Practicalities', cells: ['Costly; unavailable in some countries', 'Cheap, widely available'] },
          ]}
        />
        <p className="text-xs text-slate-500">
          <Cite ids={['prescript2020', 'lenders2014']} />
        </p>
      </Section>

      <Section id="pa" lead="Primary aldosteronism is the commonest curable cause of hypertension and damages heart and kidneys beyond what the blood pressure predicts. The 2025 guideline: screen everyone with hypertension.">
        <Steps
          items={[
            { when: 'All with hypertension', title: 'Screen: aldosterone, renin, ratio', body: 'A positive screen needs a suppressed renin. Cut-offs depend on the assay and units. Correct hypokalaemia first — it lowers aldosterone.', tone: 'warn' },
            { when: 'Positive screen', title: 'Decide by probability and surgical wish', body: 'Low probability of a unilateral source, or surgery not wanted → start an MRA. Intermediate probability and surgery wanted → aldosterone suppression test. High probability (e.g. very high aldosterone, undetectable renin, spontaneous hypokalaemia) → straight to lateralisation.' },
            { when: 'Surgical candidates', title: 'CT and adrenal vein sampling', body: 'CT misclassifies laterality in a substantial minority — adrenal vein sampling is the reference standard. 1-mg dexamethasone test in everyone with PA and an adenoma (cortisol co-secretion).' },
            { when: 'Unilateral', title: 'Laparoscopic adrenalectomy', body: 'Cures the aldosterone excess and usually improves blood pressure and potassium.', tone: 'ok' },
            { when: 'Bilateral or no surgery', title: 'MRA titrated to renin', body: 'Spironolactone first (cost, availability); a more selective MRA such as eplerenone if anti-androgen effects are a problem. If BP is uncontrolled and renin still suppressed, increase the dose.', refs: ['adler2025'] },
          ]}
        />
        <CompareTable
          caption="Drugs and conditions that distort the aldosterone-to-renin ratio"
          columns={['Effect', 'Examples', 'Why']}
          rows={[
            { label: 'False positive', cells: ['Ratio ↑', 'β-blockers, clonidine, methyldopa, NSAIDs, CKD, older age', 'Renin suppressed'] },
            { label: 'False negative', cells: ['Ratio ↓', 'Diuretics, MRAs, ACE inhibitors, ARBs, dihydropyridine CCBs, salt restriction, pregnancy', 'Renin raised'] },
            { label: 'False negative', cells: ['Ratio ↓', 'Hypokalaemia', 'Aldosterone lowered'] },
            { label: 'Little effect', cells: ['—', 'Verapamil (slow release), hydralazine, doxazosin', 'Use while adjusting other drugs'] },
          ]}
        />
        <Callout kind="pearl" title="Screen on current treatment, then interpret">
          A suppressed renin despite an ACE inhibitor, ARB or diuretic is a strong clue. Withdraw interfering drugs only when the result is borderline and it is safe to do so.
        </Callout>
      </Section>

      <Section id="pitfalls">
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ['Following benign-looking masses with serial CT', '≤ 10 HU and homogeneous ends the imaging work-up.'],
            ['Skipping hormones because the mass is small', 'Size does not predict function: every patient needs a 1-mg DST and metanephrines.'],
            ['Calling an adrenal mass "non-functioning" after a normal potassium', 'Most primary aldosteronism is normokalaemic; screen hypertensive patients with aldosterone and renin.'],
            ['Imaging before biochemistry in suspected PPGL', 'Finds incidentalomas, not answers.'],
            ['Provoking a crisis', 'Metoclopramide, unopposed β-blockers and high-dose glucocorticoids can trigger catecholamine surges in undiagnosed PPGL.'],
            ['Fixed-dose spironolactone', 'Titrate to renin: a persistently suppressed renin means persistent mineralocorticoid excess.'],
            ['Adrenalectomy on CT alone in PA', 'Non-functioning adenomas are common; adrenal vein sampling confirms the source.'],
            ['Forgetting MACS after adrenalectomy', 'The contralateral adrenal may be suppressed — cover with glucocorticoid and test.'],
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
