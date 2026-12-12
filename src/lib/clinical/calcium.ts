/* Calcium: albumin correction (with caveats), FHH screen, Ca–PTH map, PHPT surgical criteria. */

export const CALCIUM_MGDL_PER_MMOL = 4.008;

/** Payne formula. Poorly predicts ionised calcium (Kenny 2021) — prefer measured ionised Ca. */
export function correctedCalcium(caMgdl: number, albuminGdl: number): number {
  return caMgdl + 0.8 * (4 - albuminGdl);
}

/**
 * Calcium/creatinine clearance ratio = (uCa × sCr) / (sCa × uCr).
 * Any units work provided calcium units match each other and creatinine units match each other.
 */
export function caCrClearanceRatio(urineCa: number, serumCa: number, urineCr: number, serumCr: number): number {
  return (urineCa * serumCr) / (serumCa * urineCr);
}

export function interpretCaCrRatio(r: number): { band: 'fhh' | 'grey' | 'phpt'; text: string } {
  if (r < 0.01) return { band: 'fhh', text: '< 0.01: suggests FHH — confirm with CASR (± AP2S1, GNA11) testing and family screening; exclude vitamin D deficiency, low calcium intake, thiazides, lithium and low eGFR first.' };
  if (r <= 0.02) return { band: 'grey', text: '0.01–0.02: overlap zone — genetic testing if FHH remains plausible.' };
  return { band: 'phpt', text: '> 0.02: FHH unlikely; consistent with primary hyperparathyroidism.' };
}

export interface CaPthRanges {
  caLow: number; // mg/dL
  caHigh: number;
  pthLow: number; // pg/mL
  pthHigh: number;
  /** In hypercalcaemia a PTH at or above this is inappropriately normal (PTH-mediated). */
  pthInappropriate: number;
}

export const DEFAULT_CA_PTH_RANGES: CaPthRanges = { caLow: 8.5, caHigh: 10.2, pthLow: 15, pthHigh: 65, pthInappropriate: 20 };

export type CaPthZone =
  | 'pth-mediated-hypercalcemia'
  | 'pth-independent-hypercalcemia'
  | 'secondary-hpt-or-ncphpt'
  | 'hypoparathyroidism'
  | 'secondary-hpt-hypocalcemia'
  | 'normal'
  | 'low-pth-normocalcemia';

export interface CaPthInterpretation {
  zone: CaPthZone;
  title: string;
  causes: string[];
  next: string[];
  tone: 'ok' | 'warn' | 'danger' | 'info';
}

export function interpretCaPth(ca: number, pth: number, r: CaPthRanges = DEFAULT_CA_PTH_RANGES): CaPthInterpretation {
  if (ca > r.caHigh) {
    if (pth >= r.pthInappropriate) {
      return {
        zone: 'pth-mediated-hypercalcemia',
        title: 'PTH-mediated hypercalcaemia',
        causes: ['Primary hyperparathyroidism (PTH high or inappropriately "normal")', 'Familial hypocalciuric hypercalcaemia', 'Lithium', 'Tertiary hyperparathyroidism (CKD, post-transplant)'],
        next: ['24-h urine calcium + creatinine → Ca/Cr clearance ratio (FHH if < 0.01)', '25-OH vitamin D, eGFR, DXA incl. distal radius, renal imaging', 'Imaging only to localise once surgery is planned — never to make the diagnosis'],
        tone: 'danger',
      };
    }
    return {
      zone: 'pth-independent-hypercalcemia',
      title: 'PTH-independent hypercalcaemia',
      causes: ['Malignancy: PTHrP (squamous, renal, breast), osteolytic metastases, myeloma', 'Calcitriol excess: granulomatous disease, lymphoma', 'Vitamin D intoxication (25-OH D usually > 150 ng/mL)', 'Milk–alkali syndrome, thyrotoxicosis, immobilisation, vitamin A, adrenal insufficiency'],
      next: ['PTHrP, 25-OH D, 1,25-(OH)₂D', 'SPEP + serum free light chains', 'Phosphate, TSH, imaging for malignancy as indicated'],
      tone: 'danger',
    };
  }
  if (ca < r.caLow) {
    if (pth <= r.pthHigh) {
      return {
        zone: 'hypoparathyroidism',
        title: 'Hypoparathyroidism (PTH low or inappropriately normal)',
        causes: ['Post-surgical (most common: thyroid/parathyroid/neck surgery)', 'Autoimmune (isolated or APS-1)', 'Hypomagnesaemia (reversible PTH failure)', 'Infiltrative (haemochromatosis, Wilson), radiation', 'Activating CaSR variant (ADH1) — hypercalciuria on treatment'],
        next: ['Confirm with ionised calcium; check Mg, phosphate (high), creatinine', 'Correct magnesium first', 'Acute symptoms → IV calcium gluconate'],
        tone: 'warn',
      };
    }
    return {
      zone: 'secondary-hpt-hypocalcemia',
      title: 'Hypocalcaemia with appropriately high PTH',
      causes: ['Vitamin D deficiency / malabsorption (phosphate low)', 'CKD (phosphate high)', 'PTH resistance — pseudohypoparathyroidism (phosphate high)', 'Hungry bone syndrome, pancreatitis, sepsis, tumour lysis, rhabdomyolysis', 'Drugs: bisphosphonates, denosumab, foscarnet; citrate (massive transfusion)'],
      next: ['25-OH D, phosphate, Mg, creatinine', 'Treat the cause; replace vitamin D and calcium'],
      tone: 'warn',
    };
  }
  if (pth > r.pthHigh) {
    return {
      zone: 'secondary-hpt-or-ncphpt',
      title: 'Normal calcium, high PTH',
      causes: ['Secondary hyperparathyroidism: vitamin D deficiency, CKD, low calcium intake, malabsorption, loop diuretics, antiresorptives', 'Normocalcaemic PHPT — only after excluding all secondary causes'],
      next: ['Ionised calcium, 25-OH D (replete to > 30 ng/mL), eGFR, 24-h urine calcium', 'Diagnose normocalcaemic PHPT only if PTH stays high with normal ionised Ca once secondary causes are corrected'],
      tone: 'info',
    };
  }
  if (pth < r.pthLow) {
    return {
      zone: 'low-pth-normocalcemia',
      title: 'Normal calcium, low PTH',
      causes: ['Often analytical or biological variation', 'Early/partial hypoparathyroidism (e.g. post-thyroidectomy)', 'Recent calcium/vitamin D load'],
      next: ['Repeat calcium (ionised), PTH, Mg, phosphate'],
      tone: 'info',
    };
  }
  return { zone: 'normal', title: 'Calcium and PTH within range', causes: ['Normal calcium–PTH set-point'], next: ['No action'], tone: 'ok' };
}

/* ------------------------------------------------------------------ */
/* Primary hyperparathyroidism: 5th International Workshop (2022)       */
/* ------------------------------------------------------------------ */

export interface PhptInput {
  age: number;
  sex: 'female' | 'male';
  calciumAboveUln: number; // mg/dL above the upper reference limit
  lowestTScore: number | null; // lumbar spine, total hip, femoral neck or distal 1/3 radius
  vertebralFracture: boolean;
  egfr: number | null;
  urineCalcium24h: number | null; // mg/day
  stonesOrNephrocalcinosis: boolean;
}

export function phptSurgeryIndications(p: PhptInput): string[] {
  const met: string[] = [];
  if (p.calciumAboveUln > 1) met.push('Serum calcium > 1 mg/dL (0.25 mmol/L) above the upper limit of normal');
  if (p.lowestTScore != null && p.lowestTScore <= -2.5) met.push('T-score ≤ −2.5 at spine, hip, femoral neck or distal 1/3 radius');
  if (p.vertebralFracture) met.push('Vertebral fracture on imaging');
  if (p.egfr != null && p.egfr < 60) met.push('eGFR < 60 mL/min/1.73 m²');
  const uLimit = p.sex === 'female' ? 250 : 300;
  if (p.urineCalcium24h != null && p.urineCalcium24h > uLimit) met.push(`24-h urine calcium > ${uLimit} mg/day`);
  if (p.stonesOrNephrocalcinosis) met.push('Nephrolithiasis or nephrocalcinosis on imaging');
  if (p.age < 50) met.push('Age < 50 years');
  return met;
}

/* ------------------------------------------------------------------ */
/* Acute hypocalcaemia                                                  */
/* ------------------------------------------------------------------ */

/** 10% calcium gluconate: 10 mL (1 g) contains 93 mg (2.3 mmol) elemental calcium. */
export const CA_GLUCONATE_ELEMENTAL_MG_PER_ML = 9.3;
/** 10% calcium chloride: 10 mL contains 273 mg (6.8 mmol) elemental calcium — central line only. */
export const CA_CHLORIDE_ELEMENTAL_MG_PER_ML = 27.3;

export function elementalCalciumPerHour(weightKg: number): { low: number; high: number } {
  return { low: Math.round(0.5 * weightKg), high: Math.round(1.5 * weightKg) };
}
