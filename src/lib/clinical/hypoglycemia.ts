/* Adult hypoglycaemia (non-diabetic): interpretation of the panel drawn during glucose < 55 mg/dL (Cryer 2009). */

export interface HypoPanelInput {
  glucose: number; // mg/dL
  insulin: number | null; // µU/mL
  cPeptide: number | null; // ng/mL
  proinsulin: number | null; // pmol/L
  bohb: number | null; // mmol/L
  glucagonRise: number | null; // mg/dL rise 30 min after 1 mg IV glucagon
  secretagogueScreen: 'positive' | 'negative' | 'not-done';
  insulinAntibodies: 'positive' | 'negative' | 'not-done';
}

export type HypoMechanism =
  | 'not-diagnostic'
  | 'exogenous-insulin'
  | 'secretagogue'
  | 'insulin-autoimmune'
  | 'endogenous-hyperinsulinism'
  | 'igf-mediated'
  | 'non-insulin-mediated'
  | 'indeterminate';

export interface HypoInterpretation {
  mechanism: HypoMechanism;
  title: string;
  detail: string;
  next: string[];
}

export const HYPO_THRESHOLDS = { glucose: 55, insulin: 3, cPeptide: 0.6, proinsulin: 5, bohb: 2.7, glucagonRise: 25 } as const;

export function interpretHypoPanel(p: HypoPanelInput): HypoInterpretation {
  if (p.glucose >= HYPO_THRESHOLDS.glucose) {
    return {
      mechanism: 'not-diagnostic',
      title: 'Not diagnostic',
      detail: 'The panel is only interpretable when drawn with plasma glucose < 55 mg/dL (3.0 mmol/L) and symptoms (Whipple triad).',
      next: ['Capture a spontaneous episode, or perform a supervised 72-h fast (or mixed-meal test if post-prandial)'],
    };
  }
  const insulinHigh = p.insulin != null && p.insulin >= HYPO_THRESHOLDS.insulin;
  const cpepHigh = p.cPeptide != null && p.cPeptide >= HYPO_THRESHOLDS.cPeptide;
  const proHigh = p.proinsulin != null && p.proinsulin >= HYPO_THRESHOLDS.proinsulin;
  const bohbLow = p.bohb != null && p.bohb <= HYPO_THRESHOLDS.bohb;
  const glucagonResponds = p.glucagonRise != null && p.glucagonRise >= HYPO_THRESHOLDS.glucagonRise;

  if (insulinHigh && p.cPeptide != null && !cpepHigh && !proHigh) {
    return {
      mechanism: 'exogenous-insulin',
      title: 'Exogenous insulin',
      detail: 'High insulin with suppressed C-peptide and proinsulin: insulin was injected (accidental, factitious or malicious).',
      next: ['Review access to insulin; safeguarding where relevant', 'Some insulin analogues are not detected by every insulin assay — a low insulin does not exclude analogue use'],
    };
  }
  if (insulinHigh && cpepHigh && p.insulinAntibodies === 'positive') {
    return {
      mechanism: 'insulin-autoimmune',
      title: 'Insulin autoimmune syndrome (Hirata)',
      detail: 'Endogenous insulin bound to autoantibodies is released unpredictably; insulin is often very high (> 100 µU/mL) with a disproportionately high insulin:C-peptide ratio.',
      next: ['Review triggers (e.g. sulfhydryl drugs, α-lipoic acid); HLA-DR4 association', 'Small frequent low-carbohydrate meals; often remits'],
    };
  }
  if (insulinHigh && cpepHigh && p.secretagogueScreen === 'positive') {
    return {
      mechanism: 'secretagogue',
      title: 'Sulfonylurea / meglitinide',
      detail: 'Endogenous hyperinsulinism pattern with a positive secretagogue screen.',
      next: ['Identify the source (dispensing error, factitious)', 'Sulfonylurea overdose: dextrose + octreotide; admit — hypoglycaemia recurs'],
    };
  }
  if (insulinHigh && cpepHigh && proHigh) {
    return {
      mechanism: p.secretagogueScreen === 'not-done' ? 'indeterminate' : 'endogenous-hyperinsulinism',
      title: p.secretagogueScreen === 'not-done' ? 'Endogenous hyperinsulinism pattern — secretagogue screen required' : 'Endogenous hyperinsulinism',
      detail: 'Insulin ≥ 3 µU/mL, C-peptide ≥ 0.6 ng/mL and proinsulin ≥ 5 pmol/L with low β-OHB: inappropriate endogenous insulin secretion.',
      next: ['Secretagogue screen and insulin antibodies must be negative', 'Insulinoma (fasting) vs post-bariatric / non-insulinoma pancreatogenous hypoglycaemia (post-prandial)', 'Localise: pancreatic CT/MRI, endoscopic ultrasound, GLP-1 receptor PET; selective arterial calcium stimulation if unclear'],
    };
  }
  if (!insulinHigh && !cpepHigh && bohbLow && (glucagonResponds || p.glucagonRise == null)) {
    return {
      mechanism: 'igf-mediated',
      title: 'Insulin-like action without insulin — think IGF-2',
      detail: 'Suppressed insulin and C-peptide yet ketogenesis is suppressed (β-OHB ≤ 2.7 mmol/L)' + (glucagonResponds ? ' and glycogen is retained (glucagon rise ≥ 25 mg/dL).' : '.'),
      next: ['Non-islet-cell tumour hypoglycaemia: large mesenchymal tumours, hepatoma — IGF-2:IGF-1 ratio > 10', 'Glucocorticoids or tumour debulking'],
    };
  }
  if (!insulinHigh && !cpepHigh) {
    return {
      mechanism: 'non-insulin-mediated',
      title: 'Not insulin-mediated',
      detail: 'Insulin and C-peptide suppressed with appropriate ketosis.',
      next: ['Critical illness: sepsis, hepatic/renal/cardiac failure', 'Hormone deficiency: cortisol (adrenal insufficiency), growth hormone', 'Alcohol, starvation, drugs (quinine, pentamidine, quinolones, β-blockers)', 'Inborn errors of metabolism'],
    };
  }
  return {
    mechanism: 'indeterminate',
    title: 'Indeterminate pattern',
    detail: 'Results do not fit a single mechanism — check sampling, assay (analogue detection, haemolysis degrades insulin) and timing relative to glucose.',
    next: ['Repeat during a documented episode', 'Discuss with the laboratory'],
  };
}

/** ADA classification of hypoglycaemia in diabetes. */
export function hypoglycemiaLevel(glucoseMgdl: number, needsAssistance: boolean): 0 | 1 | 2 | 3 {
  if (needsAssistance) return 3;
  if (glucoseMgdl < 54) return 2;
  if (glucoseMgdl < 70) return 1;
  return 0;
}
