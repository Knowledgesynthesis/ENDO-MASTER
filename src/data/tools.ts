import type { ModuleId } from './modules';

export type ToolId =
  | 'dka-diagnose'
  | 'dka-potassium'
  | 'dka-resolution'
  | 'storm-score'
  | 'myxoedema-dose'
  | 'tft-map'
  | 'lt4-dose'
  | 'methimazole-dose'
  | 'tirads'
  | 'cosyntropin'
  | 'steroid-taper'
  | 'hpa-recovery'
  | 'incidentaloma'
  | 'ca-pth-map'
  | 'cacr'
  | 'phpt-surgery'
  | 'iv-calcium'
  | 'corrected-calcium'
  | 'sodium-planner'
  | 'sodium-tracker'
  | 'furst'
  | 'free-water'
  | 'hypo-panel'
  | 'acid-base'
  | 'osmolality'
  | 'units';

export interface ToolMeta {
  id: ToolId;
  title: string;
  module: ModuleId;
  /** Section of the module that teaches the reasoning behind the tool. */
  section: string;
  /** The bedside question the tool answers. */
  answers: string;
  refs: string[];
  /** Extra search terms. */
  keywords: string;
}

export const TOOLS: ToolMeta[] = [
  {
    id: 'dka-diagnose',
    title: 'DKA / HHS: diagnose, grade, first hours',
    module: 'dka',
    section: 'diagnose',
    answers: 'Is it DKA, HHS or both, how severe is it, and what fluids, insulin and potassium go up first?',
    refs: ['dka2024'],
    keywords: 'ketoacidosis hyperosmolar anion gap osmolality corrected sodium',
  },
  {
    id: 'dka-potassium',
    title: 'Potassium gate for insulin',
    module: 'dka',
    section: 'potassium',
    answers: 'Can insulin start at this potassium, and how much potassium goes in each litre?',
    refs: ['dka2024'],
    keywords: 'hypokalaemia kcl',
  },
  {
    id: 'dka-resolution',
    title: 'DKA resolution and switch to subcutaneous insulin',
    module: 'dka',
    section: 'resolution',
    answers: 'Has DKA resolved, and what basal–bolus dose do I prescribe for the switch?',
    refs: ['dka2024'],
    keywords: 'transition basal bolus overlap',
  },
  {
    id: 'storm-score',
    title: 'Thyroid storm: Burch–Wartofsky and JTA',
    module: 'thyroid-emergencies',
    section: 'storm-recognize',
    answers: 'Does this thyrotoxic patient meet criteria for thyroid storm?',
    refs: ['ata2016', 'burch1993', 'akamizu2012'],
    keywords: 'bwps japanese thyroid association score',
  },
  {
    id: 'myxoedema-dose',
    title: 'Myxoedema coma: IV levothyroxine',
    module: 'thyroid-emergencies',
    section: 'myxedema',
    answers: 'What loading and daily IV levothyroxine dose fits this patient?',
    refs: ['ata2014'],
    keywords: 'myxedema hypothyroid coma liothyronine',
  },
  {
    id: 'tft-map',
    title: 'Read any TSH / FT4 pair',
    module: 'thyroid',
    section: 'tft-map',
    answers: 'Where does this TSH/FT4 pair sit, what causes fit, and what do I check next?',
    refs: ['ata2016', 'ata2014'],
    keywords: 'thyroid function tests central hypothyroidism subclinical',
  },
  {
    id: 'lt4-dose',
    title: 'Levothyroxine starting dose',
    module: 'thyroid',
    section: 'hypo',
    answers: 'Full replacement or start low? What dose, and when to recheck?',
    refs: ['ata2014', 'fleseriu2016', 'ata2026preg'],
    keywords: 'hypothyroidism thyroxine dose',
  },
  {
    id: 'methimazole-dose',
    title: 'Methimazole starting dose',
    module: 'thyroid',
    section: 'graves',
    answers: 'What starting methimazole dose matches this FT4?',
    refs: ['ata2016', 'eta2018'],
    keywords: 'graves antithyroid thiamazole carbimazole',
  },
  {
    id: 'tirads',
    title: 'ACR TI-RADS for a thyroid nodule',
    module: 'thyroid',
    section: 'nodules',
    answers: 'Biopsy, follow-up or nothing for this nodule?',
    refs: ['tirads2017'],
    keywords: 'ultrasound fna nodule',
  },
  {
    id: 'cosyntropin',
    title: 'Cosyntropin (Synacthen) test',
    module: 'adrenal',
    section: 'testing',
    answers: 'Does this peak cortisol pass, using the cut-off for the assay that measured it?',
    refs: ['javorsky2021', 'bornstein2016'],
    keywords: 'acth stimulation adrenal insufficiency cortisol assay',
  },
  {
    id: 'steroid-taper',
    title: 'Steroid equivalents and taper',
    module: 'adrenal',
    section: 'giai',
    answers: 'How much glucocorticoid is this in prednisone terms, and how do I taper it?',
    refs: ['giai2024'],
    keywords: 'prednisolone dexamethasone hydrocortisone conversion',
  },
  {
    id: 'hpa-recovery',
    title: 'Has the HPA axis recovered?',
    module: 'adrenal',
    section: 'giai',
    answers: 'Can glucocorticoids stop, judging by morning cortisol on a physiological dose?',
    refs: ['giai2024'],
    keywords: 'morning cortisol glucocorticoid-induced adrenal insufficiency',
  },
  {
    id: 'incidentaloma',
    title: 'Adrenal incidentaloma: malignant? functioning?',
    module: 'adrenal-masses',
    section: 'incidentaloma',
    answers: 'Is this adrenal mass benign on CT, and which hormone tests does it need?',
    refs: ['fassnacht2023'],
    keywords: 'hounsfield mass ct dexamethasone',
  },
  {
    id: 'ca-pth-map',
    title: 'Calcium–PTH map',
    module: 'calcium',
    section: 'map',
    answers: 'Given calcium and PTH together, which disorder fits?',
    refs: ['bilezikian2022'],
    keywords: 'hypercalcaemia hypocalcaemia parathyroid',
  },
  {
    id: 'cacr',
    title: 'Calcium/creatinine clearance ratio',
    module: 'calcium',
    section: 'hypercalcemia',
    answers: 'Is this familial hypocalciuric hypercalcaemia rather than primary hyperparathyroidism?',
    refs: ['bilezikian2022'],
    keywords: 'fhh cccr urine calcium',
  },
  {
    id: 'phpt-surgery',
    title: 'Primary hyperparathyroidism: surgery criteria',
    module: 'calcium',
    section: 'phpt',
    answers: 'Does this asymptomatic patient meet a guideline criterion for parathyroidectomy?',
    refs: ['bilezikian2022'],
    keywords: 'phpt parathyroidectomy osteoporosis',
  },
  {
    id: 'iv-calcium',
    title: 'IV calcium for acute hypocalcaemia',
    module: 'calcium',
    section: 'hypocalcemia',
    answers: 'How much IV calcium do I give now, and how do I run the infusion?',
    refs: ['turner2016'],
    keywords: 'calcium gluconate tetany',
  },
  {
    id: 'corrected-calcium',
    title: 'Albumin-corrected calcium',
    module: 'calcium',
    section: 'hypocalcemia',
    answers: 'What is the albumin-adjusted calcium, and when should I measure ionised calcium instead?',
    refs: ['kenny2021'],
    keywords: 'albumin ionised calcium adjusted',
  },
  {
    id: 'sodium-planner',
    title: 'Hyponatraemia correction planner',
    module: 'pituitary',
    section: 'correction',
    answers: 'How much hypertonic saline, at what rate, and what is today’s ceiling?',
    refs: ['spasovski2014', 'verbalis2013', 'salsa2021'],
    keywords: 'hyponatremia hypertonic saline adrogue madias ods',
  },
  {
    id: 'sodium-tracker',
    title: 'Sodium correction tracker',
    module: 'pituitary',
    section: 'correction',
    answers: 'Is the correction on track, too slow, or about to overshoot?',
    refs: ['spasovski2014', 'verbalis2013'],
    keywords: 'hyponatremia overcorrection desmopressin relowering ods',
  },
  {
    id: 'furst',
    title: 'Furst ratio: will fluid restriction work?',
    module: 'pituitary',
    section: 'siad',
    answers: 'Will fluid restriction alone correct this SIAD?',
    refs: ['verbalis2013', 'spasovski2014'],
    keywords: 'siadh urine electrolytes fluid restriction',
  },
  {
    id: 'free-water',
    title: 'Hypernatraemia: free-water deficit',
    module: 'pituitary',
    section: 'polyuria',
    answers: 'How much water is missing, and how fast can I give it back?',
    refs: ['kitisin2025', 'feigin2023', 'chauhan2019'],
    keywords: 'hypernatremia water deficit diabetes insipidus',
  },
  {
    id: 'hypo-panel',
    title: 'Hypoglycaemia panel interpreter',
    module: 'hypoglycemia',
    section: 'nondiabetic',
    answers: 'Insulinoma, sulfonylurea, exogenous insulin or something else?',
    refs: ['cryer2009'],
    keywords: 'insulin c-peptide proinsulin beta-hydroxybutyrate insulinoma',
  },
  {
    id: 'acid-base',
    title: 'Acid–base in four steps',
    module: 'labs',
    section: 'acidbase',
    answers: 'What is the primary disorder, is it compensated, and is there a second one hiding?',
    refs: ['mehta2008', 'winters1967'],
    keywords: 'anion gap delta ratio winters blood gas',
  },
  {
    id: 'osmolality',
    title: 'Osmolality and osmolar gap',
    module: 'labs',
    section: 'osm',
    answers: 'Is there an unmeasured osmole (toxic alcohol), and what is the effective osmolality?',
    refs: ['hillier1999', 'dka2024'],
    keywords: 'osmolar gap toxic alcohol methanol ethylene glycol tonicity',
  },
  {
    id: 'units',
    title: 'Unit converter',
    module: 'labs',
    section: 'units',
    answers: 'Convert glucose, calcium, cortisol, creatinine and more between conventional and SI units.',
    refs: [],
    keywords: 'mg/dl mmol/l nmol/l si conversion',
  },
];

export const TOOL_BY_ID = Object.fromEntries(TOOLS.map((t) => [t.id, t])) as Record<ToolId, ToolMeta>;
