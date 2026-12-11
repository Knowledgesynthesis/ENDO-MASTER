/* Adrenal: cosyntropin interpretation, glucocorticoid equivalence, GI-AI recovery, incidentaloma triage. */

export const CORTISOL_NMOL_PER_UGDL = 27.59;

export type CortisolAssay = 'legacy' | 'elecsys-ii' | 'access' | 'lcmsms' | 'custom';

export const COSYNTROPIN_CUTOFFS: Record<Exclude<CortisolAssay, 'custom'>, { label: string; cutoff: number; source: string }> = {
  legacy: { label: 'Older polyclonal immunoassay', cutoff: 18, source: 'Classic 18 µg/dL (500 nmol/L) threshold (Endocrine Society 2016).' },
  'elecsys-ii': { label: 'Roche Elecsys Cortisol II', cutoff: 14.6, source: '30-min peak, Javorsky 2021.' },
  access: { label: 'Beckman Access', cutoff: 14.8, source: '30-min peak, Javorsky 2021.' },
  lcmsms: { label: 'LC-MS/MS', cutoff: 14.5, source: '30-min peak, Javorsky 2021.' },
};

export interface CosyntropinInput {
  peakUgdl: number;
  assay: CortisolAssay;
  customCutoff?: number;
  oralEstrogen: boolean;
  lowBindingProtein: boolean; // cirrhosis, nephrotic syndrome, critical illness, hypoalbuminaemia
  recentPituitaryInsult: boolean; // < 4–6 weeks after pituitary surgery/apoplexy
}

export interface CosyntropinResult {
  cutoff: number;
  pass: boolean;
  verdict: string;
  caveats: string[];
}

export function interpretCosyntropin(i: CosyntropinInput): CosyntropinResult {
  const cutoff = i.assay === 'custom' ? (i.customCutoff ?? 18) : COSYNTROPIN_CUTOFFS[i.assay].cutoff;
  const pass = i.peakUgdl >= cutoff;
  const caveats: string[] = [];
  if (i.oralEstrogen) caveats.push('Oral oestrogen raises cortisol-binding globulin: total cortisol overestimates free cortisol — a "pass" may be false reassurance (stop oestrogen ~6 weeks before testing if feasible).');
  if (i.lowBindingProtein) caveats.push('Low CBG/albumin lowers total cortisol: a "fail" may be falsely abnormal.');
  if (i.recentPituitaryInsult && pass) caveats.push('Within ~4–6 weeks of a pituitary insult the adrenals have not yet atrophied — a normal response does NOT exclude new secondary AI. Use a morning cortisol and clinical judgement.');
  caveats.push('Hydrocortisone and prednisolone cross-react in cortisol immunoassays: hold the morning dose (≥ 18–24 h after last hydrocortisone). Dexamethasone does not cross-react.');
  return {
    cutoff,
    pass,
    verdict: pass
      ? 'Adequate adrenal reserve — excludes primary adrenal insufficiency and established secondary AI.'
      : 'Inadequate response — adrenal insufficiency. Next: ACTH (high = primary) and renin/aldosterone.',
    caveats,
  };
}

/* ------------------------------------------------------------------ */
/* Glucocorticoid equivalence (ESE/ES 2024 GI-AI guideline, Table 1)    */
/* ------------------------------------------------------------------ */

export type Steroid =
  | 'hydrocortisone'
  | 'cortisone'
  | 'prednisone'
  | 'prednisolone'
  | 'methylprednisolone'
  | 'triamcinolone'
  | 'dexamethasone'
  | 'betamethasone'
  | 'deflazacort';

export const STEROIDS: Record<Steroid, { label: string; equivalentMg: number; physiologic: [number, number] | null; duration: 'short' | 'intermediate' | 'long' }> = {
  hydrocortisone: { label: 'Hydrocortisone', equivalentMg: 20, physiologic: [15, 25], duration: 'short' },
  cortisone: { label: 'Cortisone acetate', equivalentMg: 25, physiologic: null, duration: 'short' },
  deflazacort: { label: 'Deflazacort', equivalentMg: 7.5, physiologic: null, duration: 'short' },
  prednisone: { label: 'Prednisone', equivalentMg: 5, physiologic: [4, 6], duration: 'intermediate' },
  prednisolone: { label: 'Prednisolone', equivalentMg: 5, physiologic: [4, 6], duration: 'intermediate' },
  methylprednisolone: { label: 'Methylprednisolone', equivalentMg: 4, physiologic: [3, 5], duration: 'intermediate' },
  triamcinolone: { label: 'Triamcinolone (systemic)', equivalentMg: 4, physiologic: null, duration: 'intermediate' },
  dexamethasone: { label: 'Dexamethasone', equivalentMg: 0.5, physiologic: [0.25, 0.5], duration: 'long' },
  betamethasone: { label: 'Betamethasone', equivalentMg: 0.5, physiologic: null, duration: 'long' },
};

/** Convert a daily dose to prednisone-equivalent mg/day. */
export function toPrednisoneEquivalent(drug: Steroid, mgPerDay: number): number {
  return (mgPerDay / STEROIDS[drug].equivalentMg) * 5;
}

export function fromPrednisoneEquivalent(drug: Steroid, prednisoneMg: number): number {
  return (prednisoneMg / 5) * STEROIDS[drug].equivalentMg;
}

export type ExposureRisk = 'low' | 'possible' | 'likely';

export interface ExposureAssessment {
  prednisoneEq: number;
  supraphysiologic: boolean;
  risk: ExposureRisk;
  advice: string[];
}

/**
 * GI-AI 2024: risk when dose > physiologic (prednisone > ~5 mg/day equivalent) for ≥ 3–4 weeks.
 * Courses < 3–4 weeks can be stopped without taper or testing (R2.1).
 */
export function assessGlucocorticoidExposure(drug: Steroid, mgPerDay: number, weeks: number): ExposureAssessment {
  const prednisoneEq = toPrednisoneEquivalent(drug, mgPerDay);
  const supraphysiologic = prednisoneEq > 5;
  const advice: string[] = [];
  let risk: ExposureRisk;
  if (!supraphysiologic) {
    risk = weeks >= 52 ? 'possible' : 'low';
    advice.push('At or below the physiologic daily dose equivalent.');
    if (risk === 'possible') advice.push('Long-term use near physiologic doses can still suppress the axis in susceptible people.');
  } else if (weeks < 3) {
    risk = 'low';
    advice.push('Course < 3–4 weeks: stop without taper or testing, irrespective of dose (R2.1).');
  } else {
    risk = 'likely';
    advice.push('Supraphysiologic for ≥ 3–4 weeks: assume HPA-axis suppression.');
    advice.push('Do not test while still on supraphysiologic doses (R2.4). Taper to a physiologic dose (prednisone 4–6 mg) first.');
    advice.push('Teach sick-day rules and provide an emergency card now.');
  }
  if (STEROIDS[drug].duration === 'long' && risk !== 'low') {
    advice.push('Switch dexamethasone/betamethasone to hydrocortisone or prednisone before the final taper (R2.5).');
  }
  return { prednisoneEq, supraphysiologic, risk, advice };
}

/** GI-AI 2024 R2.7: morning (08:00–09:00) cortisol ≥ 24 h after the last glucocorticoid dose. */
export function interpretRecoveryCortisol(cortisolUgdl: number): { band: 'recovered' | 'indeterminate' | 'suppressed'; action: string } {
  if (cortisolUgdl > 10) return { band: 'recovered', action: 'HPA axis recovered: glucocorticoids can be stopped.' };
  if (cortisolUgdl >= 5) return { band: 'indeterminate', action: 'Continue the physiologic dose; repeat morning cortisol in weeks to months.' };
  return { band: 'suppressed', action: 'Continue the physiologic dose; repeat in a few months. Refer to endocrinology if no recovery after 1 year.' };
}

/* ------------------------------------------------------------------ */
/* Adrenal incidentaloma imaging triage (ESE/ENSAT 2023)                */
/* ------------------------------------------------------------------ */

export interface IncidentalomaInput {
  unenhancedHu: number | null;
  sizeCm: number;
  homogeneous: boolean;
}

export function triageIncidentaloma(i: IncidentalomaInput): { risk: 'benign' | 'indeterminate' | 'high'; imaging: string } {
  if (i.unenhancedHu != null && i.unenhancedHu <= 10 && i.homogeneous) {
    return { risk: 'benign', imaging: 'Benign (lipid-rich adenoma) regardless of size — no further imaging.' };
  }
  if (i.sizeCm > 4 && (!i.homogeneous || (i.unenhancedHu != null && i.unenhancedHu > 20))) {
    return { risk: 'high', imaging: 'High malignancy risk (> 4 cm and inhomogeneous or HU > 20): multidisciplinary review — surgery is usually indicated.' };
  }
  return {
    risk: 'indeterminate',
    imaging: 'Indeterminate: multidisciplinary review; options are immediate further imaging (contrast washout CT, chemical-shift MRI, FDG-PET) or repeat unenhanced CT in ~12 months (small, homogeneous masses).',
  };
}
