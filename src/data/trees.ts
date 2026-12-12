import type { Tree } from '../components/viz/DecisionTree';

export const HYPONATREMIA_TREE: Tree = {
  id: 'hyponatremia',
  title: 'Hyponatraemia: severity first, then cause',
  root: 'osm',
  refs: ['spasovski2014', 'verbalis2013'],
  nodes: {
    osm: {
      kind: 'question',
      prompt: 'Measured serum osmolality?',
      help: 'Rule out non-hypotonic hyponatraemia before anything else.',
      options: [
        { label: '< 275 mOsm/kg — hypotonic', next: 'symptoms' },
        { label: '≥ 275 mOsm/kg', next: 'nonhypo' },
      ],
    },
    nonhypo: {
      kind: 'result',
      tone: 'info',
      title: 'Not hypotonic hyponatraemia',
      body: 'Hyperglycaemia (correct Na⁺ for glucose), mannitol, glycine irrigation, contrast — or pseudohyponatraemia from severe hyperlipidaemia or paraproteinaemia (confirm with a direct ion-selective electrode).',
      next: ['Treat the cause, not the sodium number'],
    },
    symptoms: {
      kind: 'question',
      prompt: 'How severe are the symptoms?',
      help: 'Severe: vomiting, seizures, cardiorespiratory distress, deep somnolence, coma. Moderately severe: nausea, confusion, headache.',
      options: [
        { label: 'Severe', next: 'severe' },
        { label: 'Moderately severe', next: 'modsev' },
        { label: 'Mild or none', next: 'uosm' },
      ],
    },
    severe: {
      kind: 'result',
      tone: 'danger',
      title: 'Hypertonic saline now',
      body: '3% saline 150 mL over 20 min (US: 100 mL over 10 min); check Na⁺ and repeat — up to 3 boluses — until Na⁺ has risen ~5 mmol/L or symptoms improve. Then stop, and limit the rise to 10 mmol/L in 24 h (8 mmol/L if high risk of osmotic demyelination).',
      next: ['Count ODS risk factors: Na⁺ ≤ 105, alcohol, malnutrition, hypokalaemia, liver disease', 'Then work out the cause (restart this tree at “mild”)'],
    },
    modsev: {
      kind: 'result',
      tone: 'warn',
      title: 'One bolus, then diagnose',
      body: 'A single 150 mL bolus of 3% saline over 20 min; aim for +5 mmol/L per 24 h and stay under the limit (10, or 8 if high risk). Stop drugs that cause hyponatraemia and find the cause.',
      next: ['Recheck Na⁺ every 2–4 h — watch for a sudden water diuresis'],
    },
    uosm: {
      kind: 'question',
      prompt: 'Urine osmolality?',
      options: [
        { label: '≤ 100 mOsm/kg', next: 'lowuosm' },
        { label: '> 100 mOsm/kg', next: 'una' },
      ],
    },
    lowuosm: {
      kind: 'result',
      tone: 'info',
      title: 'Water intake outpaces solute',
      body: 'AVP is appropriately suppressed: primary polydipsia or low solute intake (beer potomania, “tea and toast”). Correct by restricting water and adding solute — and expect brisk autocorrection.',
    },
    una: {
      kind: 'question',
      prompt: 'Urine sodium (on normal salt intake, no recent diuretic)?',
      options: [
        { label: '≤ 30 mmol/L', next: 'lowuna' },
        { label: '> 30 mmol/L', next: 'ecf' },
      ],
    },
    lowuna: {
      kind: 'result',
      tone: 'warn',
      title: 'Low effective arterial volume',
      body: 'True hypovolaemia (GI losses, third spacing, remote diuretics) → isotonic fluid. Hypervolaemia (heart failure, cirrhosis, nephrotic syndrome) → fluid restriction and treat the disease.',
      next: ['Isotonic fluid switches AVP off — expect a water diuresis and overcorrection risk'],
    },
    ecf: {
      kind: 'question',
      prompt: 'Extracellular fluid volume?',
      options: [
        { label: 'Reduced, or on diuretics', next: 'renal' },
        { label: 'Normal', next: 'siad' },
      ],
    },
    renal: {
      kind: 'result',
      tone: 'warn',
      title: 'Renal sodium loss',
      body: 'Diuretics (especially thiazides), kidney disease, primary adrenal insufficiency, renal or cerebral salt wasting. Stop the diuretic, give isotonic fluid, and check cortisol.',
    },
    siad: {
      kind: 'result',
      tone: 'warn',
      title: 'Probable SIAD',
      body: 'Only after excluding hypothyroidism and glucocorticoid deficiency (secondary adrenal insufficiency mimics SIAD exactly). Fluid restriction first; if the Furst ratio is > 1 it will fail — use urea or loop diuretic + salt.',
      next: ['Causes: drugs (SSRIs, carbamazepine, cyclophosphamide, opioids), lung and CNS disease, cancer (small-cell), pain, nausea, exercise'],
    },
  },
};

export const HYPERCALCEMIA_TREE: Tree = {
  id: 'hypercalcemia',
  title: 'Hypercalcaemia: let PTH decide',
  root: 'pth',
  refs: ['bilezikian2022', 'elhajj2023'],
  nodes: {
    pth: {
      kind: 'question',
      prompt: 'Intact PTH drawn with the calcium?',
      help: 'With high calcium, any PTH above ~20 pg/mL is inappropriate.',
      options: [
        { label: 'High or inappropriately normal (≥ ~20 pg/mL)', next: 'cacr' },
        { label: 'Suppressed (< ~20 pg/mL)', next: 'pthrp' },
      ],
    },
    cacr: {
      kind: 'question',
      prompt: '24-h urine calcium/creatinine clearance ratio (vitamin D replete, off thiazides and lithium)?',
      options: [
        { label: '< 0.01', next: 'fhh' },
        { label: '0.01–0.02', next: 'grey' },
        { label: '> 0.02', next: 'phpt' },
      ],
    },
    fhh: {
      kind: 'result',
      tone: 'info',
      title: 'Familial hypocalciuric hypercalcaemia likely',
      body: 'Benign; parathyroidectomy does not cure it. Confirm with CASR (or GNA11, AP2S1) genetic testing and screen relatives.',
    },
    grey: {
      kind: 'result',
      tone: 'warn',
      title: 'Grey zone',
      body: 'PHPT and FHH overlap here. Family history, previous calcium values and genetic testing decide.',
    },
    phpt: {
      kind: 'result',
      tone: 'warn',
      title: 'Primary hyperparathyroidism',
      body: 'Assess surgical criteria: calcium > 1 mg/dL above ULN, T-score ≤ −2.5 (spine, hip or distal ⅓ radius) or vertebral fracture, eGFR < 60, urine calcium > 250/300 mg/day, stones or nephrocalcinosis, age < 50.',
      next: ['Localisation imaging (ultrasound, sestamibi, 4D-CT, choline PET) only once surgery is planned', 'Also consider lithium and tertiary hyperparathyroidism in CKD'],
    },
    pthrp: {
      kind: 'question',
      prompt: 'PTHrP?',
      options: [
        { label: 'High', next: 'humoral' },
        { label: 'Not raised', next: 'vitd' },
      ],
    },
    humoral: {
      kind: 'result',
      tone: 'danger',
      title: 'Humoral hypercalcaemia of malignancy',
      body: 'Saline + calcitonin for severe hypercalcaemia, then denosumab (preferred) or an IV bisphosphonate. Treating the tumour prevents recurrence.',
    },
    vitd: {
      kind: 'question',
      prompt: 'Vitamin D metabolites?',
      options: [
        { label: '1,25-(OH)₂D high', next: 'calcitriol' },
        { label: '25-OH-D very high (> 150 ng/mL)', next: 'vitdtox' },
        { label: 'Neither', next: 'other' },
      ],
    },
    calcitriol: {
      kind: 'result',
      tone: 'warn',
      title: 'Calcitriol-mediated',
      body: 'Granulomatous disease (sarcoidosis, TB, fungal) or lymphoma. Glucocorticoids are the specific therapy; add an antiresorptive if still severe. Stop vitamin D supplements.',
    },
    vitdtox: {
      kind: 'result',
      tone: 'warn',
      title: 'Vitamin D intoxication',
      body: 'Stop all vitamin D and calcium supplements; glucocorticoids and/or an antiresorptive for significant hypercalcaemia. Effects last weeks to months (fat storage).',
    },
    other: {
      kind: 'result',
      tone: 'info',
      title: 'Look for the other causes',
      body: 'Bone metastases or myeloma (serum protein electrophoresis, free light chains, imaging), thyrotoxicosis, immobilisation, milk-alkali syndrome (calcium carbonate), vitamin A, adrenal insufficiency, teriparatide/abaloparatide.',
    },
  },
};

export const THYROTOXICOSIS_TREE: Tree = {
  id: 'thyrotoxicosis',
  title: 'Thyrotoxicosis: find the cause',
  root: 'signs',
  refs: ['ata2016'],
  nodes: {
    signs: {
      kind: 'question',
      prompt: 'Suppressed TSH with high FT4 and/or T3. Diagnostic clinical signs?',
      options: [
        { label: 'Orbitopathy or pretibial myxoedema', next: 'gravesClinical' },
        { label: 'None', next: 'trab' },
      ],
    },
    gravesClinical: {
      kind: 'result',
      tone: 'ok',
      title: 'Graves disease (clinical diagnosis)',
      body: 'Orbitopathy with thyrotoxicosis is diagnostic; TRAb confirms. Options: antithyroid drug (methimazole), radioiodine (avoid in active orbitopathy) or thyroidectomy.',
    },
    trab: {
      kind: 'question',
      prompt: 'TSH-receptor antibodies (TRAb)?',
      options: [
        { label: 'Positive', next: 'graves' },
        { label: 'Negative', next: 'uptake' },
      ],
    },
    graves: { kind: 'result', tone: 'ok', title: 'Graves disease', body: 'TRAb is highly sensitive and specific. Start methimazole (PTU in the first trimester) with a β-blocker for symptoms; discuss definitive options.' },
    uptake: {
      kind: 'question',
      prompt: 'Radioiodine uptake and scan?',
      help: 'In pregnancy or lactation use Doppler ultrasound and the T3:T4 ratio instead.',
      options: [
        { label: 'High, diffuse', next: 'gravesNeg' },
        { label: 'High, focal or patchy', next: 'nodular' },
        { label: 'Near-absent', next: 'tg' },
      ],
    },
    gravesNeg: { kind: 'result', tone: 'ok', title: 'Graves disease with negative TRAb', body: 'Uncommon with modern TRAb assays; treat as Graves disease.' },
    nodular: { kind: 'result', tone: 'warn', title: 'Toxic adenoma or toxic multinodular goitre', body: 'Radioiodine or surgery are definitive; long-term low-dose methimazole is an alternative. Antithyroid drugs do not induce remission.' },
    tg: {
      kind: 'question',
      prompt: 'Serum thyroglobulin?',
      options: [
        { label: 'High', next: 'thyroiditis' },
        { label: 'Low or undetectable', next: 'exogenous' },
      ],
    },
    thyroiditis: {
      kind: 'result',
      tone: 'info',
      title: 'Thyroiditis or iodine load',
      body: 'Painless, postpartum, subacute (painful, raised ESR/CRP), amiodarone type 2, checkpoint inhibitors, or iodine excess. β-blocker for symptoms; NSAID or prednisolone for subacute; no thionamide (no new synthesis to block).',
      next: ['Expect a hypothyroid phase; recheck TFTs every 4–6 weeks'],
    },
    exogenous: { kind: 'result', tone: 'warn', title: 'Exogenous thyroid hormone', body: 'Suppressed thyroglobulin with low uptake: excess levothyroxine, liothyronine or thyroid extract (including supplements sold for weight loss). Rarely struma ovarii (pelvic uptake, thyroglobulin high).' },
  },
};

export const POLYURIA_TREE: Tree = {
  id: 'polyuria',
  title: 'Polyuria: AVP deficiency, AVP resistance or polydipsia',
  root: 'confirm',
  refs: ['fenske2018', 'refardt2023', 'timper2015', 'arima2022'],
  nodes: {
    confirm: {
      kind: 'question',
      prompt: '24-h urine > 50 mL/kg with osmolality < 800 mOsm/kg?',
      options: [
        { label: 'No', next: 'notPoly' },
        { label: 'Yes', next: 'solute' },
      ],
    },
    notPoly: { kind: 'result', tone: 'info', title: 'Not hypotonic polyuria', body: 'Frequency or nocturia without high volume: think bladder, prostate, nocturnal polyuria (heart failure, sleep apnoea).' },
    solute: {
      kind: 'question',
      prompt: 'Osmotic diuresis excluded (glucose, urea, mannitol, post-obstruction)?',
      options: [
        { label: 'Osmotic diuresis present', next: 'osmotic' },
        { label: 'Excluded — this is a water diuresis', next: 'baseline' },
      ],
    },
    osmotic: { kind: 'result', tone: 'info', title: 'Solute diuresis', body: 'Treat the cause (hyperglycaemia, high-protein feeds, recovery from obstruction or AKI).' },
    baseline: {
      kind: 'question',
      prompt: 'Baseline copeptin (no prior thirsting)?',
      help: 'If plasma Na⁺ is already > 147 mmol/L with dilute urine, the diagnosis is AVP deficiency or resistance — no stimulation needed.',
      options: [
        { label: '> 21.4 pmol/L', next: 'avpr' },
        { label: '≤ 21.4 pmol/L', next: 'stim' },
      ],
    },
    avpr: { kind: 'result', tone: 'warn', title: 'AVP resistance (nephrogenic)', body: 'Check lithium, calcium, potassium, recent obstruction; genetic forms in children. Thiazide + low-salt diet ± NSAID; stop the culprit drug if possible.' },
    stim: {
      kind: 'question',
      prompt: 'Stimulated copeptin?',
      help: 'Hypertonic saline to Na⁺ ≥ 150 mmol/L is the most accurate (≈ 96%); arginine is easier but less accurate (≈ 74%).',
      options: [
        { label: 'Saline ≤ 4.9 pmol/L (or arginine ≤ 3.0)', next: 'avpd' },
        { label: 'Saline > 4.9 pmol/L (or arginine > 5.2)', next: 'pp' },
        { label: 'Arginine 3.0–5.2 pmol/L', next: 'indet' },
      ],
    },
    avpd: { kind: 'result', tone: 'warn', title: 'AVP deficiency (central)', body: 'Pituitary MRI and anterior pituitary testing. Desmopressin, with a weekly delay/omission to allow aquaresis and avoid hyponatraemia.' },
    pp: { kind: 'result', tone: 'info', title: 'Primary polydipsia', body: 'Reduce intake gradually; treat psychiatric causes or dry mouth. Desmopressin is dangerous here (severe hyponatraemia).' },
    indet: { kind: 'result', tone: 'neutral', title: 'Indeterminate', body: 'Repeat with hypertonic saline-stimulated copeptin.' },
  },
};

export const CUSHING_TREE: Tree = {
  id: 'cushing',
  title: 'Cushing syndrome: find the source',
  root: 'confirmed',
  refs: ['fleseriu2021', 'nieman2008'],
  nodes: {
    confirmed: {
      kind: 'question',
      prompt: 'Hypercortisolism confirmed by at least two concordant first-line tests, with exogenous glucocorticoids excluded?',
      options: [
        { label: 'Not yet', next: 'notyet' },
        { label: 'Yes', next: 'acth' },
      ],
    },
    notyet: { kind: 'result', tone: 'neutral', title: 'Confirm before localising', body: 'Localisation tests (ACTH, MRI, IPSS) cannot diagnose hypercortisolism and mislead when it is absent. Repeat first-line tests; consider cyclic disease.' },
    acth: {
      kind: 'question',
      prompt: 'Morning plasma ACTH?',
      options: [
        { label: '< 10 pg/mL', next: 'adrenal' },
        { label: '10–20 pg/mL', next: 'greyActh' },
        { label: '> 20 pg/mL', next: 'mri' },
      ],
    },
    adrenal: { kind: 'result', tone: 'warn', title: 'ACTH-independent (adrenal)', body: 'Adrenal CT: unilateral adenoma (adrenalectomy), carcinoma (large, > 20 HU, heterogeneous), or bilateral macronodular/micronodular disease.' },
    greyActh: { kind: 'result', tone: 'neutral', title: 'Indeterminate ACTH', body: 'Repeat ACTH; a rise with CRH or desmopressin points to an ACTH-dependent source.' },
    mri: {
      kind: 'question',
      prompt: 'Pituitary MRI?',
      options: [
        { label: 'Adenoma ≥ 10 mm and concordant dynamic tests', next: 'cd' },
        { label: 'Lesion 6–9 mm', next: 'mid' },
        { label: '< 6 mm or no lesion', next: 'ipss' },
      ],
    },
    cd: { kind: 'result', tone: 'ok', title: 'Cushing disease', body: 'IPSS not required. Transsphenoidal surgery by an experienced pituitary surgeon.' },
    mid: { kind: 'result', tone: 'warn', title: 'Expert opinion differs', body: 'Many centres perform IPSS for 6–9 mm lesions; others proceed to surgery when dynamic testing is clearly concordant.' },
    ipss: {
      kind: 'question',
      prompt: 'Inferior petrosal sinus sampling: central-to-peripheral ACTH ratio?',
      options: [
        { label: '≥ 2 basal or ≥ 3 after CRH/desmopressin', next: 'cdIpss' },
        { label: 'Below these thresholds', next: 'ectopic' },
      ],
    },
    cdIpss: { kind: 'result', tone: 'ok', title: 'Pituitary source', body: 'Proceed to transsphenoidal surgery. IPSS lateralisation is unreliable for choosing the side.' },
    ectopic: { kind: 'result', tone: 'danger', title: 'Ectopic ACTH likely', body: 'Thin-slice CT neck to pelvis, then somatostatin-receptor PET. Control cortisol urgently (metyrapone, osilodrostat, etomidate) and give infection and thrombosis prophylaxis.' },
  },
};

export const HYPO_TREATMENT_TREE: Tree = {
  id: 'hypo-treatment',
  title: 'Hypoglycaemia in diabetes: treat the episode',
  root: 'glucose',
  refs: ['ada2026s6', 'mccall2023'],
  nodes: {
    glucose: {
      kind: 'question',
      prompt: 'Glucose below 70 mg/dL (3.9 mmol/L), or symptoms you cannot check?',
      help: 'If no meter is to hand and symptoms fit, treat first.',
      options: [
        { label: 'Yes', next: 'swallow' },
        { label: 'No — 70 mg/dL or above', next: 'notHypo' },
      ],
    },
    notHypo: { kind: 'result', tone: 'neutral', title: 'Not hypoglycaemia', body: 'Symptoms at normal glucose can follow a rapid fall from high levels or come from another cause. Recheck if they persist.' },
    swallow: {
      kind: 'question',
      prompt: 'Awake and able to swallow safely?',
      options: [
        { label: 'Yes', next: 'oral' },
        { label: 'No — drowsy, seizing or unconscious', next: 'where' },
      ],
    },
    oral: {
      kind: 'question',
      prompt: 'Give 15–20 g of glucose (tablets, gel, sugary drink). Glucose 15 minutes later?',
      help: 'Pure glucose works fastest. Fat (chocolate) slows absorption; protein does not prevent recurrence.',
      options: [
        { label: 'Still below 70 mg/dL', next: 'repeat' },
        { label: '70 mg/dL or above', next: 'recovered' },
      ],
    },
    repeat: { kind: 'result', tone: 'warn', title: 'Repeat 15–20 g and recheck in 15 minutes', body: 'Keep cycling until glucose is 70 mg/dL or above. If the person tires or can no longer swallow, switch to glucagon or IV glucose.' },
    recovered: {
      kind: 'result',
      tone: 'ok',
      title: 'Recovered — now stop it recurring',
      body: 'Eat a meal or snack to restore glycogen. Then ask why: missed meal, exercise, alcohol, dose error, kidney decline, new drug.',
      next: ['Sulfonylurea or long-acting insulin: hypoglycaemia can recur for hours — observe, and admit after a sulfonylurea overdose', 'Record it: one level 3 event or unexplained level 2 events mean the regimen needs review'],
    },
    where: {
      kind: 'question',
      prompt: 'Where is the patient?',
      options: [
        { label: 'Community, no IV access', next: 'glucagon' },
        { label: 'Hospital or ambulance with IV access', next: 'iv' },
      ],
    },
    glucagon: {
      kind: 'result',
      tone: 'danger',
      title: 'Glucagon now, then call for help',
      body: 'Nasal glucagon 3 mg, ready-to-use glucagon 1 mg SC/IM or dasiglucagon 0.6 mg SC — ready-to-use forms are preferred over reconstitution kits. Recovery position; expect nausea or vomiting.',
      next: ['Give oral carbohydrate once awake and able to swallow', 'Glucagon works poorly when glycogen is depleted (alcohol, starvation)'],
    },
    iv: {
      kind: 'result',
      tone: 'danger',
      title: 'IV glucose',
      body: 'About 15–25 g, e.g. 10% dextrose 150–250 mL over 10–15 minutes (gentler on veins than 50%); recheck at 10–15 minutes and repeat if still low.',
      next: ['Then oral carbohydrate, or a 10% dextrose infusion if the patient cannot eat', 'Find the cause before the next insulin dose; do not omit basal insulin in type 1 diabetes'],
    },
  },
};

export const TREES: Tree[] = [HYPONATREMIA_TREE, HYPERCALCEMIA_TREE, THYROTOXICOSIS_TREE, POLYURIA_TREE, CUSHING_TREE, HYPO_TREATMENT_TREE];
