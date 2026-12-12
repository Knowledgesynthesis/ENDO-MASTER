/**
 * Acid–base and osmolality arithmetic. Conventional units: electrolytes mmol/L,
 * glucose/BUN/ethanol mg/dL, albumin g/dL.
 */

export const GLUCOSE_MGDL_PER_MMOL = 18;
export const BUN_MGDL_PER_MMOL = 2.8;
export const ETHANOL_MGDL_PER_MMOL = 3.7;

export function anionGap(na: number, cl: number, hco3: number): number {
  return na - (cl + hco3);
}

/** Each 1 g/dL fall in albumin below 4 g/dL lowers the anion gap by ~2.5 mmol/L (Figge). */
export function albuminCorrectedAnionGap(ag: number, albuminGdl: number, referenceAlbumin = 4): number {
  return ag + 2.5 * (referenceAlbumin - albuminGdl);
}

/**
 * Delta ratio = rise in anion gap / fall in bicarbonate.
 * Returns null when bicarbonate has not fallen (ratio undefined).
 */
export function deltaRatio(ag: number, hco3: number, normalAg = 12, normalHco3 = 24): number | null {
  const fall = normalHco3 - hco3;
  if (fall <= 0) return null;
  return (ag - normalAg) / fall;
}

export type DeltaBand = 'nagma' | 'mixed' | 'pure-hagma' | 'hagma-plus-alkalosis';

export function interpretDeltaRatio(ratio: number): { band: DeltaBand; text: string } {
  if (ratio < 0.4) return { band: 'nagma', text: 'Hyperchloraemic (normal anion gap) acidosis dominates.' };
  if (ratio < 0.8) return { band: 'mixed', text: 'Combined high- and normal-anion-gap acidosis (e.g. DKA during saline resuscitation, diarrhoea).' };
  if (ratio <= 2) return { band: 'pure-hagma', text: 'Uncomplicated high-anion-gap acidosis (DKA typically ~1; lactic acidosis ~1.6).' };
  return { band: 'hagma-plus-alkalosis', text: 'High-anion-gap acidosis plus a metabolic alkalosis (vomiting, diuretics) or a pre-existing high bicarbonate (chronic respiratory acidosis).' };
}

/** Winter's formula: expected PaCO2 = 1.5 × HCO3 + 8 (± 2) mmHg for a metabolic acidosis. */
export function wintersExpectedPco2(hco3: number): { low: number; mid: number; high: number } {
  const mid = 1.5 * hco3 + 8;
  return { low: mid - 2, mid, high: mid + 2 };
}

export function respiratoryCompensation(pco2: number, hco3: number): 'appropriate' | 'additional-respiratory-acidosis' | 'additional-respiratory-alkalosis' {
  const { low, high } = wintersExpectedPco2(hco3);
  if (pco2 > high) return 'additional-respiratory-acidosis';
  if (pco2 < low) return 'additional-respiratory-alkalosis';
  return 'appropriate';
}

/** Effective (tonicity) osmolality = 2 × Na + glucose/18. Urea crosses membranes freely and is excluded. */
export function effectiveOsmolality(na: number, glucoseMgdl: number): number {
  return 2 * na + glucoseMgdl / GLUCOSE_MGDL_PER_MMOL;
}

/** Calculated total osmolality = 2 × Na + glucose/18 + BUN/2.8 (+ ethanol/3.7). */
export function calculatedOsmolality(na: number, glucoseMgdl: number, bunMgdl: number, ethanolMgdl = 0): number {
  return 2 * na + glucoseMgdl / GLUCOSE_MGDL_PER_MMOL + bunMgdl / BUN_MGDL_PER_MMOL + ethanolMgdl / ETHANOL_MGDL_PER_MMOL;
}

export function osmolarGap(measured: number, calculated: number): number {
  return measured - calculated;
}

/**
 * Sodium corrected for hyperglycaemia. Katz factor 1.6 mmol/L per 100 mg/dL glucose above 100
 * (used in the 2024 ADA/EASD/JBDS/AACE/DTS consensus); Hillier 2.4 fits better when glucose > 400 mg/dL.
 */
export function correctedSodium(na: number, glucoseMgdl: number, factor: 1.6 | 2.4 = 1.6): number {
  return na + (factor * Math.max(0, glucoseMgdl - 100)) / 100;
}
