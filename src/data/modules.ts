export type ModuleId =
  | 'dka'
  | 'thyroid-emergencies'
  | 'thyroid'
  | 'adrenal'
  | 'adrenal-masses'
  | 'cushing'
  | 'calcium'
  | 'pituitary'
  | 'hypoglycemia'
  | 'labs';

export type ModuleGroup = 'Emergencies' | 'Core endocrinology' | 'Toolkit';

export interface ModuleSection {
  id: string;
  title: string;
}

export interface ModuleMeta {
  id: ModuleId;
  path: string;
  title: string;
  short: string;
  group: ModuleGroup;
  blurb: string;
  minutes: number;
  accent: 'rose' | 'amber' | 'teal' | 'sky' | 'violet' | 'emerald' | 'indigo' | 'orange' | 'cyan' | 'slate';
  refs: string[];
  sections: ModuleSection[];
}

export const MODULES: ModuleMeta[] = [
  {
    id: 'dka',
    path: '/dka',
    title: 'DKA & HHS',
    short: 'DKA/HHS',
    group: 'Emergencies',
    blurb: 'Diagnose with the 2024 criteria, run the first hours safely, and know exactly when it is over.',
    minutes: 25,
    accent: 'rose',
    refs: ['dka2024', 'ada2026s6', 'ispad2022', 'pecarn2018'],
    sections: [
      { id: 'model', title: 'One mechanism, two crises' },
      { id: 'diagnose', title: 'Diagnose and grade' },
      { id: 'first-hours', title: 'The first hours' },
      { id: 'potassium', title: 'Potassium decides when insulin starts' },
      { id: 'resolution', title: 'Resolution and transition' },
      { id: 'hhs', title: 'HHS: slow is safe' },
      { id: 'special', title: 'Special situations' },
      { id: 'pitfalls', title: 'Pitfalls' },
    ],
  },
  {
    id: 'thyroid-emergencies',
    path: '/thyroid-emergencies',
    title: 'Thyroid storm & myxoedema coma',
    short: 'Thyroid emergencies',
    group: 'Emergencies',
    blurb: 'Score storm with BWPS and JTA, block every step of hormone action in the right order, and rescue myxoedema coma.',
    minutes: 20,
    accent: 'orange',
    refs: ['ata2016', 'burch1993', 'akamizu2012', 'satoh2016', 'lee2023', 'ata2014', 'ono2017'],
    sections: [
      { id: 'storm-recognize', title: 'Recognise thyroid storm' },
      { id: 'storm-treat', title: 'Treat storm: block every step' },
      { id: 'storm-special', title: 'Refractory storm and special cases' },
      { id: 'myxedema', title: 'Myxoedema coma' },
      { id: 'pitfalls', title: 'Pitfalls' },
    ],
  },
  {
    id: 'thyroid',
    path: '/thyroid',
    title: 'Thyroid function & disease',
    short: 'Thyroid',
    group: 'Core endocrinology',
    blurb: 'Read any TSH/FT4 pair, find the cause of thyrotoxicosis, dose levothyroxine and manage pregnancy.',
    minutes: 30,
    accent: 'amber',
    refs: ['ata2016', 'ata2014', 'ata2026preg', 'tablet2019', 'trust2017', 'bmj2019', 'eta2018', 'eugogo2021', 'douglas2020', 'tirads2017', 'favresse2018'],
    sections: [
      { id: 'axis', title: 'The axis in motion' },
      { id: 'tft-map', title: 'Read any TFT pair' },
      { id: 'hypo', title: 'Hypothyroidism' },
      { id: 'hyper', title: 'Thyrotoxicosis: find the cause' },
      { id: 'graves', title: 'Treating Graves disease' },
      { id: 'pregnancy', title: 'Pregnancy' },
      { id: 'nodules', title: 'Nodules in one screen' },
      { id: 'interference', title: 'Drugs and interference' },
    ],
  },
  {
    id: 'adrenal',
    path: '/adrenal',
    title: 'Adrenal insufficiency',
    short: 'Adrenal insufficiency',
    group: 'Core endocrinology',
    blurb: 'Treat crisis first, test correctly (assay-specific cut-offs), replace, teach sick-day rules and taper steroids safely.',
    minutes: 25,
    accent: 'violet',
    refs: ['bornstein2016', 'arlt2016', 'simpson2020', 'javorsky2021', 'giai2024', 'fleseriu2016'],
    sections: [
      { id: 'axis', title: 'The HPA axis in motion' },
      { id: 'types', title: 'Primary, secondary, glucocorticoid-induced' },
      { id: 'crisis', title: 'Adrenal crisis' },
      { id: 'testing', title: 'Testing' },
      { id: 'replacement', title: 'Replacement and stress dosing' },
      { id: 'giai', title: 'Glucocorticoid-induced AI and tapering' },
      { id: 'pitfalls', title: 'Pitfalls' },
    ],
  },
  {
    id: 'adrenal-masses',
    path: '/adrenal-masses',
    title: 'Adrenal masses & endocrine hypertension',
    short: 'Adrenal masses',
    group: 'Core endocrinology',
    blurb: 'Incidentaloma triage, pheochromocytoma and primary aldosteronism — who to test and what to do next.',
    minutes: 20,
    accent: 'indigo',
    refs: ['fassnacht2023', 'lenders2014', 'prescript2020', 'adler2025'],
    sections: [
      { id: 'incidentaloma', title: 'Incidentaloma: two questions' },
      { id: 'pheo', title: 'Pheochromocytoma and paraganglioma' },
      { id: 'pa', title: 'Primary aldosteronism' },
      { id: 'pitfalls', title: 'Pitfalls' },
    ],
  },
  {
    id: 'cushing',
    path: '/cushing',
    title: 'Cushing syndrome',
    short: 'Cushing',
    group: 'Core endocrinology',
    blurb: 'Test the right people, avoid false positives, localise with ACTH, MRI and IPSS, then treat.',
    minutes: 20,
    accent: 'sky',
    refs: ['nieman2008', 'fleseriu2021', 'fassnacht2023'],
    sections: [
      { id: 'suspect', title: 'Who to test' },
      { id: 'screen', title: 'Confirm hypercortisolism' },
      { id: 'localize', title: 'Find the source' },
      { id: 'treat', title: 'Treat' },
      { id: 'pitfalls', title: 'Pitfalls' },
    ],
  },
  {
    id: 'calcium',
    path: '/calcium',
    title: 'Calcium & parathyroid',
    short: 'Calcium',
    group: 'Core endocrinology',
    blurb: 'Let PTH sort hypercalcaemia, treat severe hypercalcaemia on the right timeline, and fix acute hypocalcaemia.',
    minutes: 30,
    accent: 'teal',
    refs: ['bilezikian2022', 'elhajj2023', 'khan2022', 'pathway2023', 'turner2016', 'kenny2021'],
    sections: [
      { id: 'regulation', title: 'The calcium–PTH loop' },
      { id: 'map', title: 'The Ca–PTH map' },
      { id: 'hypercalcemia', title: 'Hypercalcaemia work-up' },
      { id: 'severe', title: 'Severe hypercalcaemia' },
      { id: 'phpt', title: 'Primary hyperparathyroidism' },
      { id: 'hypocalcemia', title: 'Acute hypocalcaemia' },
      { id: 'hypopara', title: 'Chronic hypoparathyroidism' },
      { id: 'pitfalls', title: 'Pitfalls' },
    ],
  },
  {
    id: 'pituitary',
    path: '/pituitary',
    title: 'Pituitary, sodium & water',
    short: 'Pituitary & sodium',
    group: 'Core endocrinology',
    blurb: 'Hyponatraemia without osmotic demyelination, polyuria with copeptin, apoplexy, checkpoint-inhibitor and prolactin traps.',
    minutes: 30,
    accent: 'cyan',
    refs: ['spasovski2014', 'verbalis2013', 'salsa2021', 'ayus2025', 'berl2008', 'refardt2023sglt2', 'kitisin2025', 'feigin2023', 'chauhan2019', 'arima2022', 'timper2015', 'fenske2018', 'refardt2023', 'rajasekaran2011', 'baldeweg2016', 'biagetti2026', 'biagetti2025', 'husebye2022', 'petersenn2023', 'karavitaki2006', 'fleseriu2016'],
    sections: [
      { id: 'hyponatremia', title: 'Hyponatraemia: the approach' },
      { id: 'correction', title: 'Correct it safely' },
      { id: 'siad', title: 'SIAD treatment' },
      { id: 'polyuria', title: 'Polyuria: AVP deficiency, resistance or polydipsia' },
      { id: 'apoplexy', title: 'Pituitary apoplexy' },
      { id: 'ici', title: 'Checkpoint-inhibitor endocrinopathies' },
      { id: 'prolactin', title: 'Prolactin pitfalls' },
    ],
  },
  {
    id: 'hypoglycemia',
    path: '/hypoglycemia',
    title: 'Hypoglycaemia',
    short: 'Hypoglycaemia',
    group: 'Core endocrinology',
    blurb: 'Treat episodes fast, prevent recurrence, and work up hypoglycaemia in people without diabetes.',
    minutes: 15,
    accent: 'emerald',
    refs: ['ada2026s6', 'mccall2023', 'cryer2009', 'ada2026s16'],
    sections: [
      { id: 'levels', title: 'Levels and the body’s defences' },
      { id: 'treat', title: 'Treat an episode' },
      { id: 'prevent', title: 'Prevent the next one' },
      { id: 'nondiabetic', title: 'Hypoglycaemia without diabetes' },
    ],
  },
  {
    id: 'labs',
    path: '/labs',
    title: 'Lab toolkit & pitfalls',
    short: 'Labs',
    group: 'Toolkit',
    blurb: 'Acid–base in four steps, osmolality, and the assay artefacts that fool clinicians.',
    minutes: 15,
    accent: 'slate',
    refs: ['mehta2008', 'winters1967', 'hillier1999', 'kraut2018', 'kenny2021', 'li2017', 'favresse2018'],
    sections: [
      { id: 'acidbase', title: 'Acid–base in four steps' },
      { id: 'osm', title: 'Osmolality and the osmolar gap' },
      { id: 'interference', title: 'Assay interference' },
      { id: 'units', title: 'Unit conversion' },
    ],
  },
];

export const MODULE_BY_ID: Record<ModuleId, ModuleMeta> = Object.fromEntries(MODULES.map((m) => [m.id, m])) as Record<ModuleId, ModuleMeta>;

export const MODULE_GROUPS: ModuleGroup[] = ['Emergencies', 'Core endocrinology', 'Toolkit'];
