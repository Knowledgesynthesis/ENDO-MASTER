/* Thyroid storm scoring and thyroid function pattern recognition. */

export type BwpsCns = 'absent' | 'mild' | 'moderate' | 'severe';
export type BwpsGi = 'absent' | 'moderate' | 'severe';
export type BwpsChf = 'absent' | 'mild' | 'moderate' | 'severe';

export interface BwpsInput {
  temp: number;
  tempUnit: 'C' | 'F';
  cns: BwpsCns;
  gi: BwpsGi;
  hr: number;
  chf: BwpsChf;
  af: boolean;
  precipitant: boolean;
}

export interface BwpsItem {
  label: string;
  points: number;
  max: number;
}

export interface BwpsResult {
  total: number;
  items: BwpsItem[];
  band: 'storm' | 'impending' | 'unlikely';
}

/** Burch & Wartofsky 1993 temperature bands (°F 99.0–99.9 → 5 … ≥104 → 30; °C 37.2/37.8/38.3/38.9/39.4/40). */
export function bwpsTemperaturePoints(temp: number, unit: 'C' | 'F'): number {
  const t = unit === 'C' ? [37.2, 37.8, 38.3, 38.9, 39.4, 40] : [99, 100, 101, 102, 103, 104];
  let pts = 0;
  t.forEach((threshold, i) => {
    if (temp >= threshold) pts = (i + 1) * 5;
  });
  return pts;
}

/** Original bands: 99–109 → 5, 110–119 → 10, 120–129 → 15, 130–139 → 20, ≥140 → 25. */
export function bwpsHeartRatePoints(hr: number): number {
  if (hr >= 140) return 25;
  if (hr >= 130) return 20;
  if (hr >= 120) return 15;
  if (hr >= 110) return 10;
  if (hr >= 99) return 5;
  return 0;
}

const CNS_POINTS: Record<BwpsCns, number> = { absent: 0, mild: 10, moderate: 20, severe: 30 };
const GI_POINTS: Record<BwpsGi, number> = { absent: 0, moderate: 10, severe: 20 };
const CHF_POINTS: Record<BwpsChf, number> = { absent: 0, mild: 5, moderate: 10, severe: 15 };

export function bwps(input: BwpsInput): BwpsResult {
  const items: BwpsItem[] = [
    { label: 'Temperature', points: bwpsTemperaturePoints(input.temp, input.tempUnit), max: 30 },
    { label: 'CNS effects', points: CNS_POINTS[input.cns], max: 30 },
    { label: 'GI–hepatic dysfunction', points: GI_POINTS[input.gi], max: 20 },
    { label: 'Heart rate', points: bwpsHeartRatePoints(input.hr), max: 25 },
    { label: 'Heart failure', points: CHF_POINTS[input.chf], max: 15 },
    { label: 'Atrial fibrillation', points: input.af ? 10 : 0, max: 10 },
    { label: 'Precipitating event', points: input.precipitant ? 10 : 0, max: 10 },
  ];
  const total = items.reduce((s, i) => s + i.points, 0);
  const band = total >= 45 ? 'storm' : total >= 25 ? 'impending' : 'unlikely';
  return { total, items, band };
}

export const BWPS_MAX = 140;

/* ------------------------------------------------------------------ */
/* Japan Thyroid Association criteria (Akamizu 2012)                    */
/* ------------------------------------------------------------------ */

export interface JtaInput {
  thyrotoxicosis: boolean; // raised FT3 and/or FT4
  hormonesUnavailable: boolean; // labs not available but thyroid disease history, goitre or exophthalmos
  cns: boolean; // restlessness, delirium, psychosis, somnolence, coma (GCS ≤ 14)
  fever: boolean; // ≥ 38 °C
  tachycardia: boolean; // ≥ 130/min (incl. AF rate)
  chf: boolean; // pulmonary oedema, rales > half lung fields, cardiogenic shock, NYHA IV / Killip ≥ III
  giHepatic: boolean; // nausea, vomiting, diarrhoea, or bilirubin > 3 mg/dL
}

export type JtaCategory = 'TS1' | 'TS2' | 'not-met';

export function jta(input: JtaInput): { category: JtaCategory; reason: string } {
  const others = [input.fever, input.tachycardia, input.chf, input.giHepatic].filter(Boolean).length;
  const ts1Pattern = (input.cns && others >= 1) || others >= 3;
  if (input.thyrotoxicosis) {
    if (ts1Pattern) {
      return {
        category: 'TS1',
        reason: input.cns ? 'Thyrotoxicosis + CNS manifestation + ≥ 1 other feature.' : 'Thyrotoxicosis + ≥ 3 non-CNS features.',
      };
    }
    if (others === 2) return { category: 'TS2', reason: 'Thyrotoxicosis + 2 non-CNS features.' };
    return { category: 'not-met', reason: 'Feature combination below TS2 threshold.' };
  }
  if (input.hormonesUnavailable && ts1Pattern) {
    return { category: 'TS2', reason: 'TS1 feature pattern, thyroid hormones unavailable but thyroid disease evident.' };
  }
  return { category: 'not-met', reason: 'Thyrotoxicosis (raised FT3/FT4) is a prerequisite.' };
}

/* ------------------------------------------------------------------ */
/* TSH / FT4 patterns                                                   */
/* ------------------------------------------------------------------ */

export interface TftRanges {
  tshLow: number;
  tshHigh: number;
  ft4Low: number;
  ft4High: number;
}

export const DEFAULT_TFT_RANGES: TftRanges = { tshLow: 0.4, tshHigh: 4.0, ft4Low: 0.8, ft4High: 1.8 };

export type TftPattern =
  | 'euthyroid'
  | 'primary-hypo'
  | 'subclinical-hypo'
  | 'overt-hyper'
  | 'subclinical-hyper'
  | 't3-toxicosis'
  | 'central-or-nti'
  | 'inappropriate-tsh';

export interface TftInterpretation {
  pattern: TftPattern;
  title: string;
  summary: string;
  think: string[];
  next: string[];
  tone: 'ok' | 'warn' | 'danger' | 'info';
}

export function interpretTft(tsh: number, ft4: number, t3: 'low' | 'normal' | 'high' | 'unknown' = 'unknown', r: TftRanges = DEFAULT_TFT_RANGES): TftInterpretation {
  const tshS = tsh < r.tshLow ? 'low' : tsh > r.tshHigh ? 'high' : 'normal';
  const ft4S = ft4 < r.ft4Low ? 'low' : ft4 > r.ft4High ? 'high' : 'normal';

  if (tshS === 'high' && ft4S === 'low') {
    return {
      pattern: 'primary-hypo',
      title: 'Primary hypothyroidism',
      summary: 'The gland is failing; the pituitary responds appropriately with a high TSH.',
      think: ['Hashimoto thyroiditis (TPO antibodies)', 'Post-RAI / post-thyroidectomy', 'Drugs: amiodarone, lithium, checkpoint inhibitors, tyrosine-kinase inhibitors', 'Hypothyroid phase of thyroiditis (transient)'],
      next: ['Levothyroxine ~1.6 µg/kg/day if young and well; start 25–50 µg/day if older or coronary disease', 'Recheck TSH 6–8 weeks after each dose change'],
      tone: 'warn',
    };
  }
  if (tshS === 'high' && ft4S === 'normal') {
    return {
      pattern: 'subclinical-hypo',
      title: 'Subclinical hypothyroidism',
      summary: tsh >= 10 ? 'TSH ≥ 10 mU/L: higher progression risk — treatment is reasonable.' : 'TSH < 10 mU/L: most non-pregnant adults gain nothing from levothyroxine (TRUST; BMJ 2019 guideline).',
      think: ['Repeat with TPO antibodies in 6–12 weeks — many mild elevations normalise on retesting', 'Recovery phase of non-thyroidal illness', 'Untreated adrenal insufficiency', 'Assay interference / macro-TSH', 'Normal ageing shifts TSH upward'],
      next: ['Treat if pregnant/planning pregnancy, TSH ≥ 10, or (individualised) younger symptomatic patients', 'Otherwise monitor TSH every 6–12 months'],
      tone: 'info',
    };
  }
  if (tshS === 'low' && ft4S === 'high') {
    return {
      pattern: 'overt-hyper',
      title: 'Overt hyperthyroidism (thyrotoxicosis)',
      summary: 'Autonomous thyroid hormone excess suppresses TSH.',
      think: ['Graves disease (TRAb positive, diffuse uptake)', 'Toxic multinodular goitre / toxic adenoma (nodular uptake)', 'Thyroiditis — painless, postpartum, subacute, amiodarone type 2 (low uptake)', 'Exogenous T4 (low thyroglobulin)', 'hCG-mediated (hyperemesis, molar pregnancy)'],
      next: ['TRAb; if negative or unclear → radioiodine uptake/scan', 'β-blocker for symptoms', 'Treat the cause: thionamide, RAI or surgery for Graves/nodules; supportive for thyroiditis'],
      tone: 'danger',
    };
  }
  if (tshS === 'low' && ft4S === 'normal') {
    if (t3 === 'high') {
      return {
        pattern: 't3-toxicosis',
        title: 'T3 toxicosis',
        summary: 'TSH suppressed with high T3 but normal FT4 — early Graves or autonomous nodule.',
        think: ['Early Graves disease', 'Toxic adenoma / toxic multinodular goitre', 'Exogenous liothyronine'],
        next: ['TRAb, uptake scan', 'Treat as overt hyperthyroidism'],
        tone: 'danger',
      };
    }
    return {
      pattern: 'subclinical-hyper',
      title: 'Subclinical hyperthyroidism',
      summary: tsh < 0.1 ? 'Grade 2 (TSH < 0.1): AF and bone-loss risk — treat if ≥ 65 y, cardiac risk, osteoporosis or symptoms.' : 'Grade 1 (TSH 0.1–0.4): usually observe; consider treatment if ≥ 65 y or cardiac/bone risk.',
      think: ['Levothyroxine over-replacement', 'Autonomous nodule / early Graves', 'Non-thyroidal illness, glucocorticoids, dopamine (suppress TSH)', 'First trimester (hCG)'],
      next: ['Measure T3 (exclude T3 toxicosis)', 'Repeat in 6–12 weeks', 'TRAb / scan if persistent'],
      tone: 'warn',
    };
  }
  if (ft4S === 'low' && tshS !== 'high') {
    return {
      pattern: 'central-or-nti',
      title: 'Low FT4 without a raised TSH',
      summary: 'The pituitary is not responding: central hypothyroidism, non-thyroidal illness, or recent treatment of hyperthyroidism (TSH stays suppressed for weeks).',
      think: ['Pituitary/hypothalamic disease (look for other axis deficits)', 'Non-thyroidal illness (critical illness, starvation)', 'Recovering from treated hyperthyroidism', 'Drugs: glucocorticoids, dopamine, somatostatin analogues, bexarotene'],
      next: ['Morning cortisol before starting levothyroxine — T4 can precipitate adrenal crisis', 'Other pituitary hormones ± MRI', 'In central hypothyroidism dose by FT4 (target upper half), not TSH'],
      tone: 'warn',
    };
  }
  if (ft4S === 'high' && tshS !== 'low') {
    return {
      pattern: 'inappropriate-tsh',
      title: 'High FT4 with a non-suppressed TSH',
      summary: 'Discordant pattern — exclude artefact before chasing rare disease.',
      think: ['Assay interference: biotin, heterophile antibodies, anti-T4 antibodies, heparin (in-vitro FFA rise)', 'Levothyroxine taken just before sampling / erratic adherence', 'Amiodarone (raises FT4)', 'Familial dysalbuminaemic hyperthyroxinaemia', 'TSH-secreting pituitary adenoma (raised α-subunit, mass on MRI)', 'Resistance to thyroid hormone β (THRB variant)'],
      next: ['Repeat on a different platform after stopping biotin ≥ 2–3 days', 'Then α-subunit, SHBG, pituitary MRI, family studies'],
      tone: 'info',
    };
  }
  return {
    pattern: 'euthyroid',
    title: 'Euthyroid pattern',
    summary: 'TSH and FT4 within range. A normal TSH essentially excludes primary thyroid dysfunction in a stable outpatient.',
    think: ['If pituitary disease is suspected, a normal TSH does not exclude central hypothyroidism'],
    next: ['No thyroid treatment indicated'],
    tone: 'ok',
  };
}

/** Levothyroxine starting dose (µg/day). */
export function levothyroxineStart(weightKg: number, olderOrCardiac: boolean): { dose: number; note: string } {
  if (olderOrCardiac) return { dose: 25, note: 'Start 25–50 µg/day and titrate by 12.5–25 µg every 6–8 weeks.' };
  const raw = 1.6 * weightKg;
  const dose = Math.round(raw / 12.5) * 12.5;
  return { dose, note: `Full replacement ≈ 1.6 µg/kg/day (${Math.round(raw)} µg), rounded to the nearest 12.5 µg tablet strength.` };
}

/* ------------------------------------------------------------------ */
/* ACR TI-RADS (Tessler 2017)                                           */
/* ------------------------------------------------------------------ */

export type TiradsComposition = 'cystic' | 'spongiform' | 'mixed' | 'solid';
export type TiradsEcho = 'anechoic' | 'iso' | 'hypo' | 'very-hypo';
export type TiradsShape = 'wider' | 'taller';
export type TiradsMargin = 'smooth' | 'lobulated' | 'ete';

export interface TiradsInput {
  composition: TiradsComposition;
  echogenicity: TiradsEcho;
  shape: TiradsShape;
  margin: TiradsMargin;
  /** Echogenic foci — additive. */
  macrocalcification: boolean;
  rimCalcification: boolean;
  punctateFoci: boolean;
  /** Maximum diameter in cm (null if unknown). */
  sizeCm: number | null;
}

export interface TiradsResult {
  points: number;
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
  /** FNA and follow-up size thresholds in cm (null for TR1–2). */
  fnaAt: number | null;
  followAt: number | null;
  action: 'none' | 'follow' | 'fna' | 'thresholds';
  advice: string;
}

const TIRADS_LABEL = ['', 'TR1 benign', 'TR2 not suspicious', 'TR3 mildly suspicious', 'TR4 moderately suspicious', 'TR5 highly suspicious'];
const TIRADS_THRESHOLDS: Record<3 | 4 | 5, { fna: number; follow: number; schedule: string }> = {
  3: { fna: 2.5, follow: 1.5, schedule: 'ultrasound at 1, 3 and 5 years' },
  4: { fna: 1.5, follow: 1.0, schedule: 'ultrasound at 1, 2, 3 and 5 years' },
  5: { fna: 1.0, follow: 0.5, schedule: 'ultrasound every year for 5 years' },
};

export function tiradsPoints(i: Omit<TiradsInput, 'sizeCm'>): number {
  // Spongiform nodules score 0 and no further points are added.
  if (i.composition === 'spongiform') return 0;
  const composition = { cystic: 0, mixed: 1, solid: 2 }[i.composition];
  const echo = { anechoic: 0, iso: 1, hypo: 2, 'very-hypo': 3 }[i.echogenicity];
  const shape = i.shape === 'taller' ? 3 : 0;
  const margin = { smooth: 0, lobulated: 2, ete: 3 }[i.margin];
  const foci = (i.macrocalcification ? 1 : 0) + (i.rimCalcification ? 2 : 0) + (i.punctateFoci ? 3 : 0);
  return composition + echo + shape + margin + foci;
}

export function tiradsLevel(points: number): 1 | 2 | 3 | 4 | 5 {
  if (points <= 1) return 1;
  if (points === 2) return 2;
  if (points === 3) return 3;
  if (points <= 6) return 4;
  return 5;
}

export function tirads(i: TiradsInput): TiradsResult {
  const points = tiradsPoints(i);
  const level = tiradsLevel(points);
  const label = TIRADS_LABEL[level];
  if (level <= 2) return { points, level, label, fnaAt: null, followAt: null, action: 'none', advice: 'No FNA and no ultrasound follow-up for this nodule.' };
  const t = TIRADS_THRESHOLDS[level as 3 | 4 | 5];
  if (i.sizeCm == null) {
    return { points, level, label, fnaAt: t.fna, followAt: t.follow, action: 'thresholds', advice: `FNA if ≥ ${t.fna} cm; follow-up (${t.schedule}) if ≥ ${t.follow} cm.` };
  }
  if (i.sizeCm >= t.fna) return { points, level, label, fnaAt: t.fna, followAt: t.follow, action: 'fna', advice: `FNA: ${level === 5 ? 'highly' : level === 4 ? 'moderately' : 'mildly'} suspicious nodule ≥ ${t.fna} cm.` };
  if (i.sizeCm >= t.follow) return { points, level, label, fnaAt: t.fna, followAt: t.follow, action: 'follow', advice: `No FNA yet. Follow-up ${t.schedule}; FNA if it reaches ${t.fna} cm or features change.` };
  return { points, level, label, fnaAt: t.fna, followAt: t.follow, action: 'none', advice: `Below the follow-up size (${t.follow} cm): no FNA or routine follow-up.` };
}

/* ------------------------------------------------------------------ */
/* Methimazole starting dose by FT4 multiple of the upper limit (ATA 2016) */
/* ------------------------------------------------------------------ */

export function methimazoleStart(ft4: number, ft4Uln: number): { ratio: number; dose: string } {
  const ratio = ft4 / ft4Uln;
  if (ratio < 1.5) return { ratio, dose: '5–10 mg/day' };
  if (ratio < 2) return { ratio, dose: '10–20 mg/day' };
  return { ratio, dose: '30–40 mg/day (split dose may control severe disease faster)' };
}
