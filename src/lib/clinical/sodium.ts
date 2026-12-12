/* Sodium and water: total body water, infusate effects, correction limits, free-water deficit. */

export type Sex = 'male' | 'female';

/** Watson-style fractions used with Adrogué–Madias: 0.6 young men, 0.5 young women & older men, 0.45 older women. */
export function totalBodyWater(weightKg: number, sex: Sex, older: boolean): number {
  const f = sex === 'male' ? (older ? 0.5 : 0.6) : older ? 0.45 : 0.5;
  return weightKg * f;
}

export interface Infusate {
  id: string;
  label: string;
  na: number;
  k: number;
}

export const INFUSATES: Infusate[] = [
  { id: 'hs3', label: '3% NaCl', na: 513, k: 0 },
  { id: 'ns', label: '0.9% NaCl', na: 154, k: 0 },
  { id: 'pl', label: 'Plasma-Lyte 148', na: 140, k: 5 },
  { id: 'rl', label: 'Ringer’s lactate', na: 130, k: 4 },
  { id: 'hns', label: '0.45% NaCl', na: 77, k: 0 },
  { id: 'd5w', label: '5% dextrose', na: 0, k: 0 },
];

/**
 * Predicted change in serum Na after infusing `volumeL` of fluid (single-compartment mass balance;
 * equals Adrogué–Madias for 1 L). Ignores ongoing urine losses — real correction is often faster
 * once the ADH stimulus resolves (aquaresis).
 */
export function predictedSodiumChange(serumNa: number, infusate: Pick<Infusate, 'na' | 'k'>, volumeL: number, tbw: number): number {
  if (volumeL <= 0) return 0;
  return (volumeL * (infusate.na + infusate.k - serumNa)) / (tbw + volumeL);
}

/** Adrogué–Madias: change in serum Na per 1 L of infusate. */
export function adrogueMadias(serumNa: number, infusate: Pick<Infusate, 'na' | 'k'>, tbw: number): number {
  return (infusate.na + infusate.k - serumNa) / (tbw + 1);
}

/** Volume (L) needed for a target rise; null if the infusate cannot raise Na. */
export function volumeForRise(serumNa: number, infusate: Pick<Infusate, 'na' | 'k'>, rise: number, tbw: number): number | null {
  const gap = infusate.na + infusate.k - serumNa;
  if (gap <= rise || rise <= 0) return null;
  // rise = V(gap)/(tbw+V)  →  V = rise·tbw / (gap − rise)
  return (rise * tbw) / (gap - rise);
}

export interface CorrectionLimits {
  goal24h: string;
  limit24h: number;
  limit48h: number | null;
}

/**
 * Europe (Spasovski 2014): ≤ 10 mmol/L in first 24 h, ≤ 8 each subsequent 24 h.
 * US expert panel (Verbalis 2013): high ODS risk → ≤ 8 mmol/L in any 24 h.
 */
export function correctionLimits(highOdsRisk: boolean): CorrectionLimits {
  return highOdsRisk ? { goal24h: '4–6 mmol/L', limit24h: 8, limit48h: null } : { goal24h: '4–8 mmol/L', limit24h: 10, limit48h: 18 };
}

export interface OdsRiskFactors {
  naAtOrBelow105: boolean;
  hypokalemia: boolean;
  alcoholUseDisorder: boolean;
  malnutrition: boolean;
  advancedLiverDisease: boolean;
}

export function highOdsRisk(f: OdsRiskFactors): boolean {
  return Object.values(f).some(Boolean);
}

/** Free-water deficit (L) for hypernatraemia. */
export function freeWaterDeficit(serumNa: number, tbw: number, targetNa = 140): number {
  return Math.max(0, tbw * (serumNa / targetNa - 1));
}

/** Furst: (urine Na + urine K) / serum Na. > 1 → fluid restriction will fail. */
export function furstRatio(urineNa: number, urineK: number, serumNa: number): { ratio: number; advice: string } {
  const ratio = (urineNa + urineK) / serumNa;
  let advice: string;
  if (ratio > 1) advice = 'Fluid restriction will not work — use urea, tolvaptan, or loop diuretic + salt.';
  else if (ratio >= 0.5) advice = 'Restrict to ~500 mL/day; likely to need a second-line agent.';
  else advice = 'Restrict to ~1 L/day.';
  return { ratio, advice };
}

/* ------------------------------------------------------------------ */
/* Water excretion capacity (Berl 2008)                                 */
/* ------------------------------------------------------------------ */

export interface WaterBalanceInput {
  /** Daily solute excretion (≈ intake), mOsm/day. */
  solute: number;
  /** Lowest urine osmolality the kidney reaches (no ADH ≈ 50) or the fixed value in SIAD, mOsm/kg. */
  urineOsm: number;
  /** True when ADH holds urine osmolality fixed (SIAD); false when the kidney can dilute freely. */
  adhFixed: boolean;
  /** Fluid intake, L/day. */
  intakeL: number;
  /** Net insensible loss (skin and lungs minus metabolic water), L/day. */
  insensibleL?: number;
  serumNa: number;
  tbw: number;
}

export interface WaterBalance {
  /** Most urine the solute load allows, L/day. */
  capacityL: number;
  /** Urine actually passed, L/day. */
  urineL: number;
  /** Water retained (+) or lost (−), L/day. */
  netL: number;
  /** Serum Na after one day at this balance (no change in body solute). */
  naAfter: number;
}

/**
 * Urine volume = solute excreted ÷ urine osmolality. Without ADH the kidney can dilute to ~50 mOsm/kg,
 * so the ceiling is solute/50; with ADH fixed (SIAD) every day's urine volume is solute/U-osm.
 */
export function waterBalance(i: WaterBalanceInput): WaterBalance {
  const insensible = i.insensibleL ?? 0.5;
  const osm = Math.max(1, i.urineOsm);
  const capacityL = Math.max(0, i.solute) / osm;
  const urineL = i.adhFixed ? capacityL : Math.min(capacityL, Math.max(0, i.intakeL - insensible));
  const netL = i.intakeL - insensible - urineL;
  const naAfter = (i.serumNa * i.tbw) / Math.max(1, i.tbw + netL);
  return { capacityL, urineL, netL, naAfter };
}

/** Free water retained from 1 L of 0.9% saline (308 mOsm) when urine osmolality is fixed. */
export function salineWaterRetained(urineOsm: number): number {
  return 1 - 308 / Math.max(1, urineOsm);
}

/* ------------------------------------------------------------------ */
/* Correction tracker                                                   */
/* ------------------------------------------------------------------ */

export interface NaPoint {
  h: number;
  na: number;
}

export type CorrectionStatus = 'ok' | 'slow' | 'watch' | 'over' | 'falling';

export interface CorrectionTrack {
  /** Latest Na minus baseline. */
  rise: number;
  /** Ceiling (rise from baseline) at the latest time point. */
  ceiling: number;
  /** Largest rise inside any 24-h window. */
  maxWindowRise: number;
  /** Rise at 24 h if the current average rate continued (only before 24 h). */
  projected24: number | null;
  status: CorrectionStatus;
}

/**
 * Standard risk: ≤ 10 mmol/L in the first 24 h and ≤ 18 in 48 h.
 * High ODS risk: ≤ 8 mmol/L in any 24-h window (so ≤ 16 in 48 h).
 * "watch" fires within 2 mmol/L of the ceiling; "slow" when the rise is below 4 at ≥ 24 h.
 */
export function trackCorrection(baseline: number, points: NaPoint[], highRisk: boolean): CorrectionTrack {
  const pts = [{ h: 0, na: baseline }, ...points.filter((p) => p.h > 0 && Number.isFinite(p.na))].sort((a, b) => a.h - b.h);
  const last = pts[pts.length - 1];
  const day = highRisk ? 8 : 10;
  const ceilingAt = (h: number) => (h <= 24 ? day : highRisk ? 16 : 18);
  let maxWindowRise = 0;
  let windowBreach = false;
  for (let j = 1; j < pts.length; j++) {
    for (let i = 0; i < j; i++) {
      if (pts[j].h - pts[i].h <= 24 + 1e-9) {
        const r = pts[j].na - pts[i].na;
        if (r > maxWindowRise) maxWindowRise = r;
        if (highRisk && r > day) windowBreach = true;
      }
    }
    if (pts[j].na - baseline > ceilingAt(pts[j].h)) windowBreach = true;
  }
  const rise = last.na - baseline;
  const ceiling = ceilingAt(last.h);
  const projected24 = last.h > 0 && last.h < 24 ? (rise / last.h) * 24 : null;
  let status: CorrectionStatus;
  if (windowBreach) status = 'over';
  else if (rise < 0) status = 'falling';
  else if (rise >= ceiling - 2 || (highRisk && maxWindowRise >= day - 2)) status = 'watch';
  else if (last.h >= 24 && rise < 4) status = 'slow';
  else status = 'ok';
  return { rise, ceiling, maxWindowRise, projected24, status };
}
