import { correctedSodium, effectiveOsmolality, BUN_MGDL_PER_MMOL } from './acidbase';

/**
 * Hyperglycaemic crises in adults, per the 2024 ADA/EASD/JBDS/AACE/DTS consensus
 * (Umpierrez et al., Diabetes Care 2024;47:1257; Diabetologia 2024;67:1455).
 */

export type UrineKetones = 'neg' | 'trace' | '1+' | '2+' | '3+';
export type MentalStatus = 'alert' | 'drowsy' | 'stupor';

export interface CrisisInput {
  glucose: number; // mg/dL
  knownDiabetes: boolean;
  bohb?: number | null; // β-hydroxybutyrate, mmol/L
  urineKetones?: UrineKetones | null;
  ph?: number | null; // venous
  hco3?: number | null; // mmol/L
  na: number; // mmol/L
  bun?: number | null; // mg/dL
  mental: MentalStatus;
}

export type CrisisDiagnosis =
  | 'dka'
  | 'euglycemic-dka'
  | 'mixed'
  | 'hhs'
  | 'ketoacidosis-without-d'
  | 'no-crisis'
  | 'incomplete';

export type DkaSeverity = 'mild' | 'moderate' | 'severe';

export interface CrisisResult {
  d: boolean;
  k: boolean | null;
  a: boolean | null;
  hyperosmolar: boolean;
  effectiveOsm: number;
  totalOsm: number | null;
  correctedNa: number;
  diagnosis: CrisisDiagnosis;
  severity: DkaSeverity | null;
  severityDrivers: string[];
  levelOfCare: string;
  missing: string[];
}

export const DIAGNOSIS_LABEL: Record<CrisisDiagnosis, string> = {
  dka: 'Diabetic ketoacidosis',
  'euglycemic-dka': 'Euglycaemic DKA',
  mixed: 'Mixed DKA / HHS',
  hhs: 'Hyperglycaemic hyperosmolar state',
  'ketoacidosis-without-d': 'Ketoacidosis without the "D" criterion',
  'no-crisis': 'Criteria for DKA or HHS not met',
  incomplete: 'Insufficient data',
};

function ketonesPositive(bohb?: number | null, urine?: UrineKetones | null): boolean | null {
  if (bohb != null && Number.isFinite(bohb)) return bohb >= 3;
  if (urine) return urine === '2+' || urine === '3+';
  return null;
}

function acidotic(ph?: number | null, hco3?: number | null): boolean | null {
  const hasPh = ph != null && Number.isFinite(ph);
  const hasHco3 = hco3 != null && Number.isFinite(hco3);
  if (!hasPh && !hasHco3) return null;
  return (hasPh && (ph as number) < 7.3) || (hasHco3 && (hco3 as number) < 18);
}

export function dkaSeverity(input: Pick<CrisisInput, 'ph' | 'hco3' | 'bohb' | 'mental'>): { severity: DkaSeverity; drivers: string[] } {
  const severe: string[] = [];
  const moderate: string[] = [];
  const { ph, hco3, bohb, mental } = input;
  if (ph != null) {
    if (ph < 7.0) severe.push('pH < 7.00');
    else if (ph <= 7.25) moderate.push('pH 7.00–7.25');
  }
  if (hco3 != null) {
    if (hco3 < 10) severe.push('HCO₃ < 10');
    else if (hco3 < 15) moderate.push('HCO₃ 10–<15');
  }
  if (bohb != null && bohb > 6) severe.push('β-OHB > 6.0');
  if (mental === 'stupor') severe.push('stupor/coma');
  else if (mental === 'drowsy') moderate.push('drowsy');
  if (severe.length) return { severity: 'severe', drivers: severe };
  if (moderate.length) return { severity: 'moderate', drivers: moderate };
  return { severity: 'mild', drivers: ['pH > 7.25 / HCO₃ 15–18, alert'] };
}

export function classifyCrisis(input: CrisisInput): CrisisResult {
  const effectiveOsm = effectiveOsmolality(input.na, input.glucose);
  const totalOsm = input.bun != null && Number.isFinite(input.bun) ? effectiveOsm + input.bun / BUN_MGDL_PER_MMOL : null;
  const hyperosmolar = effectiveOsm > 300 || (totalOsm != null && totalOsm > 320);
  const d = input.glucose >= 200 || input.knownDiabetes;
  const k = ketonesPositive(input.bohb, input.urineKetones);
  const a = acidotic(input.ph, input.hco3);
  const missing: string[] = [];
  if (k === null) missing.push('β-hydroxybutyrate (or urine ketones)');
  if (input.ph == null) missing.push('venous pH');
  if (input.hco3 == null) missing.push('bicarbonate');

  let diagnosis: CrisisDiagnosis;
  const dka = d && k === true && a === true;
  const hhs =
    input.glucose >= 600 &&
    hyperosmolar &&
    k === false &&
    input.ph != null &&
    input.ph >= 7.3 &&
    input.hco3 != null &&
    input.hco3 >= 15;

  if (dka && input.glucose >= 600 && hyperosmolar) diagnosis = 'mixed';
  else if (dka && input.glucose < 200) diagnosis = 'euglycemic-dka';
  else if (dka) diagnosis = 'dka';
  else if (hhs) diagnosis = 'hhs';
  else if (!d && k === true && a === true) diagnosis = 'ketoacidosis-without-d';
  else if (k === null || a === null || (input.glucose >= 600 && (input.ph == null || input.hco3 == null))) diagnosis = 'incomplete';
  else diagnosis = 'no-crisis';

  let severity: DkaSeverity | null = null;
  let severityDrivers: string[] = [];
  if (diagnosis === 'dka' || diagnosis === 'euglycemic-dka' || diagnosis === 'mixed') {
    const s = dkaSeverity(input);
    severity = s.severity;
    severityDrivers = s.drivers;
  }

  let levelOfCare = '—';
  if (diagnosis === 'hhs' || diagnosis === 'mixed') levelOfCare = 'ICU or high-dependency unit';
  else if (severity === 'severe') levelOfCare = 'ICU';
  else if (severity === 'moderate') levelOfCare = 'Step-down / intermediate care';
  else if (severity === 'mild') levelOfCare = 'Ward or observation unit';

  return {
    d,
    k,
    a,
    hyperosmolar,
    effectiveOsm,
    totalOsm,
    correctedNa: correctedSodium(input.na, input.glucose),
    diagnosis,
    severity,
    severityDrivers,
    levelOfCare,
    missing,
  };
}

/* ------------------------------------------------------------------ */
/* Potassium                                                            */
/* ------------------------------------------------------------------ */

export type PotassiumZone = 'hold-insulin' | 'replace' | 'no-potassium';

export interface PotassiumAction {
  zone: PotassiumZone;
  insulin: string;
  potassium: string;
  monitoring: string;
}

/** 2024 consensus: K < 3.5 → delay insulin, give K 10 mmol/h; 3.5–5.0 → 20–30 mmol/L of fluid to keep 4–5; > 5.0 → none. */
export function potassiumAction(k: number): PotassiumAction {
  if (k < 3.5) {
    return {
      zone: 'hold-insulin',
      insulin: 'Do not start insulin yet.',
      potassium: 'Give potassium 10 mmol/h IV until K⁺ > 3.5 mmol/L, then start insulin.',
      monitoring: 'Cardiac monitor; recheck K⁺ hourly.',
    };
  }
  if (k <= 5.0) {
    return {
      zone: 'replace',
      insulin: 'Start / continue insulin.',
      potassium: 'Add 20–30 mmol K⁺ to each litre of IV fluid; target K⁺ 4–5 mmol/L.',
      monitoring: 'K⁺ 2 h after starting insulin, then every 4 h.',
    };
  }
  return {
    zone: 'no-potassium',
    insulin: 'Start / continue insulin.',
    potassium: 'No potassium yet — total-body K⁺ is still depleted; it will fall quickly with insulin.',
    monitoring: 'Recheck K⁺ within 2 h; add K⁺ once it falls below 5.0 mmol/L.',
  };
}

/* ------------------------------------------------------------------ */
/* Initial orders                                                       */
/* ------------------------------------------------------------------ */

export interface InitialPlanInput {
  diagnosis: CrisisDiagnosis;
  severity: DkaSeverity | null;
  weightKg: number;
  k: number;
  glucose: number; // mg/dL
  ph?: number | null;
  fluidCaution: boolean; // older/frail, heart failure, ESKD, pregnancy
}

export interface PlanStep {
  id: 'fluids' | 'potassium' | 'insulin' | 'dextrose' | 'bicarbonate' | 'monitoring' | 'other';
  title: string;
  detail: string;
  urgent?: boolean;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function initialPlan(p: InitialPlanInput): PlanStep[] {
  const steps: PlanStep[] = [];
  const crisis = p.diagnosis === 'dka' || p.diagnosis === 'euglycemic-dka' || p.diagnosis === 'mixed' || p.diagnosis === 'hhs';
  if (!crisis) return steps;
  const isHhs = p.diagnosis === 'hhs';
  const kAct = potassiumAction(p.k);

  steps.push({
    id: 'fluids',
    title: 'Fluids first',
    detail: p.fluidCaution
      ? 'Give 250 mL boluses of isotonic saline or a balanced crystalloid with frequent haemodynamic reassessment (older/frail, heart failure, ESKD, pregnancy).'
      : 'Isotonic saline or a balanced crystalloid (Ringer’s lactate / Plasma-Lyte; faster DKA resolution) at 500–1000 mL/h for the first 2–4 h. Replace the deficit over 24–48 h.',
    urgent: true,
  });

  steps.push({ id: 'potassium', title: `Potassium (K⁺ ${p.k} mmol/L)`, detail: `${kAct.potassium} ${kAct.monitoring}`, urgent: kAct.zone === 'hold-insulin' });

  const fixed01 = round1(0.1 * p.weightKg);
  const fixed005 = round1(0.05 * p.weightKg);
  let insulin: string;
  if (kAct.zone === 'hold-insulin') {
    insulin = `Hold insulin until K⁺ > 3.5 mmol/L. Then fixed-rate IV insulin ${isHhs ? `0.05 U/kg/h (${fixed005} U/h)` : `0.1 U/kg/h (${fixed01} U/h)`}.`;
  } else if (isHhs) {
    insulin = `Fixed-rate IV insulin 0.05 U/kg/h (${fixed005} U/h) when there is no significant ketonaemia (use 0.1 U/kg/h if β-OHB ≥ 3 or acidotic = mixed). Many units start fluids alone and add insulin once glucose stops falling with fluids.`;
  } else {
    insulin = `Fixed-rate IV insulin 0.1 U/kg/h (${fixed01} U/h); give 0.1 U/kg IV/IM bolus only if IV access is delayed.`;
    if (p.severity === 'mild' || p.severity === 'moderate') {
      insulin += ' Uncomplicated mild/moderate DKA: SC rapid-acting analogue every 1–2 h is an equivalent alternative outside the ICU.';
    }
    insulin += ` Consider early basal insulin 0.15–0.3 U/kg SC (${round1(0.15 * p.weightKg)}–${round1(0.3 * p.weightKg)} U) to prevent rebound.`;
  }
  steps.push({ id: 'insulin', title: 'Insulin', detail: insulin });

  if (p.diagnosis === 'euglycemic-dka') {
    steps.push({
      id: 'dextrose',
      title: 'Dextrose from the start',
      detail: 'Glucose < 200 mg/dL: run 5–10% dextrose alongside the crystalloid from the outset so insulin can continue until ketones clear. Stop the SGLT2 inhibitor.',
      urgent: true,
    });
  } else if (isHhs) {
    steps.push({
      id: 'dextrose',
      title: 'Dextrose when glucose < 250 mg/dL',
      detail: 'Aim for a glucose fall ≤ 90–120 mg/dL/h, osmolality fall 3–8 mOsm/kg/h and Na⁺ fall ≤ 10 mmol/L per 24 h. Add 5–10% dextrose once glucose < 250 mg/dL.',
    });
  } else {
    steps.push({
      id: 'dextrose',
      title: p.glucose < 250 ? 'Dextrose now (glucose already < 250 mg/dL)' : 'Dextrose when glucose < 250 mg/dL',
      detail: `Add 5–10% dextrose and reduce insulin to 0.05 U/kg/h (${fixed005} U/h). Keep insulin running until ketoacidosis resolves — glucose normalises long before ketones do.`,
      urgent: p.glucose < 250,
    });
  }

  if (!isHhs && p.ph != null && p.ph < 7.0) {
    steps.push({
      id: 'bicarbonate',
      title: 'Bicarbonate (pH < 7.0 only)',
      detail: 'Consider 100 mmol sodium bicarbonate (8.4%) in 400 mL sterile water every 2 h until pH > 7.0; watch K⁺ closely.',
    });
  }

  steps.push({
    id: 'monitoring',
    title: 'Monitoring',
    detail: isHhs
      ? 'Capillary glucose every 1–2 h; electrolytes, creatinine and osmolality every 4 h. Prophylactic LMWH unless contraindicated.'
      : 'Capillary glucose every 1–2 h; electrolytes, phosphate, creatinine, β-OHB and venous pH every 4 h. Prophylactic LMWH unless contraindicated.',
  });

  steps.push({
    id: 'other',
    title: 'Find the trigger',
    detail: 'Infection, insulin omission, new type 1 diabetes, MI/stroke, pancreatitis, SGLT2 inhibitors, glucocorticoids, antipsychotics, cocaine, checkpoint inhibitors, pregnancy.',
  });

  return steps;
}

/* ------------------------------------------------------------------ */
/* Resolution                                                           */
/* ------------------------------------------------------------------ */

export interface ResolutionInput {
  bohb?: number | null;
  ph?: number | null;
  hco3?: number | null;
  glucose?: number | null;
}

export function dkaResolved(r: ResolutionInput): { resolved: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const ketonesOk = r.bohb != null && r.bohb < 0.6;
  const acidOk = (r.ph != null && r.ph >= 7.3) || (r.hco3 != null && r.hco3 >= 18);
  if (!ketonesOk) reasons.push(r.bohb == null ? 'β-OHB not measured' : 'β-OHB still ≥ 0.6 mmol/L');
  if (!acidOk) reasons.push('venous pH < 7.3 and HCO₃ < 18 mmol/L');
  if (r.glucose != null && r.glucose >= 200) reasons.push('glucose ideally < 200 mg/dL (not required)');
  return { resolved: ketonesOk && acidOk, reasons };
}

export interface HhsResolutionInput {
  osm: number;
  glucose: number;
  urineOutputMlKgH: number;
  cognitionImproved: boolean;
}

export function hhsResolved(r: HhsResolutionInput): boolean {
  return r.osm < 300 && r.glucose < 250 && r.urineOutputMlKgH > 0.5 && r.cognitionImproved;
}

/** Estimated SC total daily dose when transitioning off IV insulin (insulin-naive). */
export function transitionTdd(weightKg: number, hypoglycemiaRisk: boolean): { low: number; high: number } {
  if (hypoglycemiaRisk) return { low: Math.round(0.3 * weightKg), high: Math.round(0.3 * weightKg) };
  return { low: Math.round(0.5 * weightKg), high: Math.round(0.6 * weightKg) };
}
