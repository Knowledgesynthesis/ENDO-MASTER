/* Conventional ↔ SI unit conversions for common endocrine analytes. */

export interface Analyte {
  id: string;
  name: string;
  conventional: string;
  si: string;
  /** SI = conventional × factor (linear analytes). */
  factor?: number;
  toSi?: (v: number) => number;
  fromSi?: (v: number) => number;
  note?: string;
}

export const ANALYTES: Analyte[] = [
  { id: 'glucose', name: 'Glucose', conventional: 'mg/dL', si: 'mmol/L', factor: 1 / 18 },
  { id: 'calcium', name: 'Calcium (total or ionised)', conventional: 'mg/dL', si: 'mmol/L', factor: 1 / 4.008 },
  { id: 'phosphate', name: 'Phosphate', conventional: 'mg/dL', si: 'mmol/L', factor: 0.3229 },
  { id: 'magnesium', name: 'Magnesium', conventional: 'mg/dL', si: 'mmol/L', factor: 0.4114 },
  { id: 'creatinine', name: 'Creatinine', conventional: 'mg/dL', si: 'µmol/L', factor: 88.42 },
  { id: 'bun', name: 'Urea nitrogen (BUN → urea)', conventional: 'mg/dL', si: 'mmol/L', factor: 0.357 },
  { id: 'albumin', name: 'Albumin', conventional: 'g/dL', si: 'g/L', factor: 10 },
  { id: 'cortisol', name: 'Cortisol', conventional: 'µg/dL', si: 'nmol/L', factor: 27.59 },
  { id: 'acth', name: 'ACTH', conventional: 'pg/mL', si: 'pmol/L', factor: 0.2202 },
  { id: 'ft4', name: 'Free T4', conventional: 'ng/dL', si: 'pmol/L', factor: 12.87 },
  { id: 'ft3', name: 'Free T3', conventional: 'pg/mL', si: 'pmol/L', factor: 1.536 },
  { id: 'tt3', name: 'Total T3', conventional: 'ng/dL', si: 'nmol/L', factor: 0.01536 },
  { id: 'pth', name: 'PTH', conventional: 'pg/mL', si: 'pmol/L', factor: 0.106 },
  { id: 'vitd', name: '25-OH vitamin D', conventional: 'ng/mL', si: 'nmol/L', factor: 2.496 },
  { id: 'calcitriol', name: '1,25-(OH)₂ vitamin D', conventional: 'pg/mL', si: 'pmol/L', factor: 2.6 },
  { id: 'insulin', name: 'Insulin', conventional: 'µU/mL', si: 'pmol/L', factor: 6, note: 'Factor 6.0 (WHO standard); some laboratories still use 6.945.' },
  { id: 'cpeptide', name: 'C-peptide', conventional: 'ng/mL', si: 'nmol/L', factor: 0.331 },
  { id: 'prolactin', name: 'Prolactin', conventional: 'ng/mL', si: 'mIU/L', factor: 21.2, note: 'Assay-dependent; 21.2 for the WHO 3rd IS.' },
  { id: 'testosterone', name: 'Testosterone', conventional: 'ng/dL', si: 'nmol/L', factor: 0.0347 },
  { id: 'aldosterone', name: 'Aldosterone', conventional: 'ng/dL', si: 'pmol/L', factor: 27.7 },
  {
    id: 'hba1c',
    name: 'HbA1c',
    conventional: '% (NGSP)',
    si: 'mmol/mol (IFCC)',
    toSi: (v) => (v - 2.15) * 10.929,
    fromSi: (v) => v / 10.929 + 2.15,
  },
];

export function toSi(a: Analyte, v: number): number {
  if (a.toSi) return a.toSi(v);
  return v * (a.factor ?? 1);
}

export function fromSi(a: Analyte, v: number): number {
  if (a.fromSi) return a.fromSi(v);
  return v / (a.factor ?? 1);
}

export const mgdlToMmolGlucose = (v: number) => v / 18;
export const mmolToMgdlGlucose = (v: number) => v * 18;
export const ugdlToNmolCortisol = (v: number) => v * 27.59;
export const nmolToUgdlCortisol = (v: number) => v / 27.59;
export const mgdlToMmolCalcium = (v: number) => v / 4.008;
export const mmolToMgdlCalcium = (v: number) => v * 4.008;
