import type { Question } from './types';

/**
 * Board-style questions. Each explanation states the rule, the number and the source;
 * `why` explains the most tempting wrong answers.
 */
export const QUESTIONS: Question[] = [
  /* ------------------------------------------------------------------ DKA / HHS */
  {
    id: 'dka-1',
    module: 'dka',
    stem: 'A 54-year-old with type 2 diabetes on empagliflozin presents 2 days after laparoscopic cholecystectomy with vomiting. Glucose 176 mg/dL (9.8 mmol/L), pH 7.19, HCO₃⁻ 11 mmol/L, β-hydroxybutyrate 5.1 mmol/L, anion gap 22. What is the diagnosis and the key treatment adjustment?',
    options: [
      'Starvation ketosis — oral intake and observation',
      'Euglycaemic DKA — IV insulin with dextrose-containing fluid from the start; stop the SGLT2 inhibitor',
      'Not DKA, because glucose is below 250 mg/dL',
      'Lactic acidosis — give bicarbonate',
      'Alcoholic ketoacidosis — thiamine and dextrose only',
    ],
    answer: 1,
    explanation:
      'The 2024 consensus defines DKA as D (glucose ≥ 200 mg/dL or known diabetes) + K (β-OHB ≥ 3.0 mmol/L or urine ketones ≥ 2+) + A (pH < 7.3 and/or HCO₃⁻ < 18 mmol/L). About 1 in 10 DKA episodes is euglycaemic — SGLT2 inhibitors, surgery, fasting and pregnancy are the classic settings. Treat as DKA, but run 5–10% dextrose with the insulin from the outset so insulin can continue until ketones clear.',
    why: {
      0: 'Starvation ketosis rarely drops HCO₃⁻ below 18 mmol/L or pushes β-OHB to 5.',
      2: 'The old 250 mg/dL threshold missed euglycaemic DKA; it was replaced by glucose ≥ 200 mg/dL or a history of diabetes.',
      3: 'β-OHB 5.1 mmol/L fully explains the anion gap, and bicarbonate is only considered below pH 7.0.',
    },
    refs: ['dka2024'],
  },
  {
    id: 'dka-2',
    module: 'dka',
    stem: 'A 23-year-old with type 1 diabetes in DKA has K⁺ 3.1 mmol/L, glucose 486 mg/dL and pH 7.08. IV access is in place. What is the next step?',
    options: [
      'Start insulin 0.1 U/kg/h and add 20 mmol KCl to each litre',
      'Give an insulin bolus of 0.1 U/kg, then start the infusion',
      'Start IV fluids with potassium replacement and hold insulin until K⁺ is ≥ 3.5 mmol/L',
      'Give sodium bicarbonate because pH is below 7.1',
      'Replace phosphate before anything else',
    ],
    answer: 2,
    explanation:
      'Total-body potassium is depleted by 3–6 mmol/kg even when serum K⁺ looks normal. Insulin drives K⁺ into cells, so with K⁺ < 3.5 mmol/L insulin waits while K⁺ is replaced (about 10 mmol/h). Once K⁺ is 3.5–5.0, add 20–30 mmol K⁺ per litre to keep it at 4–5 mmol/L. Hypokalaemia develops in about half of treated patients; K⁺ ≤ 2.5 mmol/L is linked to higher mortality.',
    why: {
      0: 'Insulin at K⁺ 3.1 can precipitate arrhythmia and respiratory muscle weakness.',
      1: 'A bolus is only for when an IV infusion cannot be started promptly — and insulin must still wait for K⁺ ≥ 3.5.',
      3: 'Bicarbonate is considered only at pH < 7.0 and lowers K⁺ further.',
      4: 'Routine phosphate replacement has no proven benefit; reserve it for severe hypophosphataemia with cardiac, respiratory or muscle compromise.',
    },
    refs: ['dka2024'],
  },
  {
    id: 'dka-3',
    module: 'dka',
    stem: 'Eighteen hours into DKA treatment: glucose 182 mg/dL, pH 7.33, HCO₃⁻ 17 mmol/L, anion gap 15, β-OHB 0.4 mmol/L, urine ketones 2+. Is the DKA resolved?',
    options: [
      'No — the anion gap is still above 12',
      'No — urine ketones are still positive',
      'Yes — β-OHB < 0.6 mmol/L and pH ≥ 7.3',
      'No — HCO₃⁻ must also be ≥ 18 mmol/L',
      'No — glucose must be below 150 mg/dL',
    ],
    answer: 2,
    explanation:
      'Resolution (2024): β-OHB < 0.6 mmol/L plus venous pH ≥ 7.3 or HCO₃⁻ ≥ 18 mmol/L. A persistently low bicarbonate with cleared ketones usually reflects hyperchloraemic acidosis from saline, not ongoing ketoacidosis. Next: give SC basal insulin 1–2 h before stopping the infusion and let the patient eat.',
    why: {
      0: 'The consensus no longer uses the anion gap to define resolution; chloride from saline distorts it.',
      1: 'Urine strips detect acetoacetate, which rises as β-OHB is oxidised — urine ketones lag the blood by a day or more.',
      3: 'Either pH ≥ 7.3 or HCO₃⁻ ≥ 18 is sufficient alongside β-OHB < 0.6.',
      4: 'Glucose is not a resolution criterion; it normalises long before ketoacidosis clears.',
    },
    refs: ['dka2024'],
  },
  {
    id: 'dka-4',
    module: 'dka',
    stem: 'An adult in severe DKA has venous pH 6.94, HCO₃⁻ 4 mmol/L and K⁺ 4.6 mmol/L after the first litre of fluid. Which statement about bicarbonate is correct?',
    options: [
      'Bicarbonate is indicated whenever pH is below 7.2',
      'Consider 100 mmol sodium bicarbonate in 400 mL sterile water over 2 h, repeated until pH > 7.0, with close K⁺ monitoring',
      'Give 50 mmol as an IV push and repeat until HCO₃⁻ exceeds 15 mmol/L',
      'Bicarbonate is contraindicated in adults at any pH',
      'Give bicarbonate instead of insulin until pH exceeds 7.1',
    ],
    answer: 1,
    explanation:
      'Bicarbonate can cause hypokalaemia, reduced tissue oxygen delivery, cerebral oedema and paradoxical CNS acidosis, and has not improved outcomes above pH 7.0. The 2024 consensus suggests considering it only below pH 7.0, where severe acidaemia impairs myocardial contractility and vascular tone.',
    why: {
      0: 'Above pH 7.0 the harms outweigh any benefit.',
      2: 'Rapid hypertonic boluses risk hypokalaemia and hypernatraemia; the target is pH > 7.0, not a bicarbonate value.',
      4: 'Only insulin switches off ketogenesis.',
    },
    refs: ['dka2024'],
  },
  {
    id: 'dka-5',
    module: 'dka',
    stem: 'A 78-year-old is found confused. Glucose 1,040 mg/dL (57.8 mmol/L), Na⁺ 149 mmol/L, BUN 64 mg/dL, β-OHB 0.7 mmol/L, pH 7.38, HCO₃⁻ 22 mmol/L. Which plan is right?',
    options: [
      'Insulin 0.1 U/kg/h to bring glucose below 250 mg/dL within 4 h',
      'Isotonic fluid first; low-dose insulin 0.05 U/kg/h (some units wait until glucose stops falling with fluid alone); aim for glucose fall ≤ 90–120 mg/dL/h and osmolality fall 3–8 mOsm/kg/h',
      'Start with 0.45% saline because sodium is high',
      'Bicarbonate to counter the hyperosmolality',
      'Treat exactly as DKA with insulin 0.1 U/kg/h',
    ],
    answer: 1,
    explanation:
      'HHS: glucose ≥ 600 mg/dL, effective osmolality > 300 mOsm/kg (here 2 × 149 + 1040/18 ≈ 356) or total > 320, without significant ketoacidosis. Fluids alone lower glucose substantially. Rapid falls in glucose and osmolality shift water into brain cells (cerebral oedema, osmotic demyelination), so go slow: Na⁺ should fall by no more than 10 mmol/L per 24 h. Manage in high-dependency care with prophylactic LMWH.',
    why: {
      0: 'A rapid glucose fall is exactly what causes neurological harm in HHS.',
      2: 'A rising Na⁺ early is expected as glucose falls; switch to hypotonic fluid only if osmolality stops falling despite adequate positive fluid balance.',
      4: 'β-OHB 0.7 and pH 7.38 exclude significant ketoacidosis; HHS needs half the insulin dose.',
    },
    refs: ['dka2024'],
  },
  {
    id: 'dka-6',
    module: 'dka',
    stem: 'DKA has resolved and the patient is eating. The team plans to stop the IV insulin infusion at 18:00. When should the first subcutaneous basal dose be given?',
    options: [
      'At 18:00, as the infusion stops',
      '1–2 hours before the infusion stops',
      'Next morning; rapid-acting insulin only overnight',
      'Only once glucose has stayed below 180 mg/dL for 24 h',
      'Not needed in type 2 diabetes',
    ],
    answer: 1,
    explanation:
      'IV insulin acts for minutes after it stops; SC basal insulin needs 1–2 h to start working. Overlap them to prevent rebound ketosis. Giving basal insulin (0.15–0.3 U/kg) early, alongside the infusion, further reduces rebound hyperglycaemia. Insulin-naive patients typically need 0.5–0.6 U/kg/day in total (less if at risk of hypoglycaemia).',
    why: {
      0: 'With no overlap, ketogenesis restarts in the gap.',
      2: 'Correction-only insulin leaves no basal cover — a common cause of DKA recurrence.',
      4: 'Anyone coming off an insulin infusion needs SC insulin cover; many with type 2 diabetes leave on insulin.',
    },
    refs: ['dka2024'],
  },
  {
    id: 'dka-7',
    module: 'dka',
    stem: 'The PECARN FLUID trial randomised children with DKA (2 × 2 design) to fast vs slow rehydration and 0.9% vs 0.45% saline. What did it show?',
    options: [
      'Fast rehydration doubled clinically apparent cerebral oedema',
      'Neither rate nor sodium content significantly changed neurological outcomes; clinically apparent brain injury occurred in 0.9% of episodes',
      '0.45% saline reduced brain injury compared with 0.9% saline',
      'Strict fluid restriction prevented brain injury',
      'Bicarbonate prevented brain injury',
    ],
    answer: 1,
    explanation:
      'In 1,389 episodes, GCS fell below 14 in 3.5% and clinically apparent brain injury occurred in 0.9%, with no significant difference between arms in mental status, memory or IQ. Brain injury tracks DKA severity rather than the fluid protocol within the tested ranges — so rehydrate adequately and monitor neurology closely.',
    why: {
      0: 'No arm differed significantly.',
      2: 'Sodium content made no significant difference.',
      4: 'Bicarbonate use is a recognised risk factor for cerebral oedema in children, not a protection.',
    },
    refs: ['pecarn2018', 'ispad2022'],
  },

  /* ------------------------------------------------------------------ Thyroid emergencies */
  {
    id: 'te-1',
    module: 'thyroid-emergencies',
    stem: 'A thyrotoxic patient with pneumonia: temperature 38.6 °C, HR 128 in atrial fibrillation, agitated, diarrhoea, no heart failure. What is the Burch–Wartofsky score?',
    options: ['35 — no storm', '45 — impending storm', '60', '70 — highly suggestive of storm', '85'],
    answer: 3,
    explanation:
      'Temperature 38.3–38.8 °C = 15; HR 120–129 = 15; atrial fibrillation = 10; agitation (mild CNS) = 10; diarrhoea (moderate GI) = 10; heart failure = 0; precipitant present = 10. Total 70. BWPS ≥ 45 is highly suggestive of storm, 25–44 suggests impending storm. Use the score to support — not replace — clinical judgement, and score the Japanese (JTA) criteria alongside.',
    refs: ['burch1993', 'ata2016', 'akamizu2012'],
  },
  {
    id: 'te-2',
    module: 'thyroid-emergencies',
    stem: 'In thyroid storm, why is the thionamide given at least 1 hour before iodine (SSKI or Lugol’s)?',
    options: [
      'Iodine given first is a substrate for new hormone synthesis and can worsen thyrotoxicosis',
      'Iodine inactivates thionamides',
      'Iodine causes immediate hypothyroidism that thionamides reverse',
      'Iodine blocks thionamide absorption',
      'So that β-blockade can take effect first',
    ],
    answer: 0,
    explanation:
      'Sequence: block synthesis (thionamide) → block release (iodine ≥ 1 h later) → block peripheral effects (β-blocker) → reduce T4→T3 conversion (PTU, glucocorticoid) → treat the trigger, fever (paracetamol, not salicylates, which free T4 from binding proteins) and organ failure.',
    refs: ['ata2016', 'satoh2016'],
  },
  {
    id: 'te-3',
    module: 'thyroid-emergencies',
    stem: 'Which statement about thionamide choice in thyroid storm is best supported by current evidence?',
    options: [
      'PTU lowers mortality compared with methimazole',
      'In a large US ICU cohort, PTU and methimazole had similar mortality and adverse events',
      'Methimazole is contraindicated in storm',
      'Withhold thionamides until thyroid hormone results return',
      'PTU is preferred throughout pregnancy',
    ],
    answer: 1,
    explanation:
      'Guidelines historically favoured PTU because it also blocks T4→T3 conversion, but a comparative-effectiveness study of 1,383 critically ill patients found no difference in death or discharge to hospice (8.5% PTU vs 6.3% MMI; adjusted difference 0.6%, P = 0.64) or adverse events. Either drug is reasonable; methimazole has less hepatotoxicity, PTU is preferred in the first trimester.',
    why: {
      0: 'No mortality difference was found.',
      3: 'Treat on clinical grounds — waiting costs lives.',
      4: 'PTU is preferred in the first trimester only, because of its hepatotoxicity.',
    },
    refs: ['lee2023', 'ata2016'],
  },
  {
    id: 'te-4',
    module: 'thyroid-emergencies',
    stem: 'In thyroid storm a patient has HR 156 (atrial fibrillation), BP 84/52 mmHg, ejection fraction 20% and pulmonary oedema. Which rate-control approach does the Japanese storm guideline support?',
    options: [
      'Propranolol 60–80 mg orally every 4 h',
      'A short-acting β₁-selective blocker (landiolol or esmolol) titrated cautiously with inotropic/ICU support, stopping if systolic BP < 80 mmHg or cardiac index ≤ 2.2',
      'IV verapamil bolus',
      'Withhold storm treatment until the heart recovers',
      'Digoxin alone, because β-blockers are contraindicated in heart failure',
    ],
    answer: 1,
    explanation:
      'JTA/JES 2016 recommends β₁-selective agents (landiolol, esmolol IV; bisoprolol orally) first and does not recommend propranolol. Target HR ≤ 130; stop β-blockade if HR < 80, systolic BP < 80 mmHg or cardiac index ≤ 2.2 L/min/m². Consider plasmapheresis if there is no improvement within 24–48 h; ECMO for cardiogenic shock.',
    why: {
      0: 'Non-selective, longer-acting β-blockade can precipitate collapse in low-output failure.',
      2: 'Negative inotropy and vasodilation worsen shock.',
      4: 'β-blockade is not contraindicated; digitalis is an adjunct in AF and is less effective in thyrotoxicosis.',
    },
    refs: ['satoh2016'],
  },
  {
    id: 'te-5',
    module: 'thyroid-emergencies',
    stem: 'An 81-year-old with untreated hypothyroidism is admitted stuporous: temperature 33.1 °C, Na⁺ 121 mmol/L, HR 48. TSH 68 mU/L, FT4 undetectable. Which initial plan is correct?',
    options: [
      'Oral levothyroxine 1.6 µg/kg daily',
      'IV hydrocortisone, then IV levothyroxine 200–400 µg loading (lower end if frail or cardiac) followed by daily IV replacement; passive rewarming; ICU',
      'IV levothyroxine 500 µg daily for a week',
      'Active external rewarming as the first priority',
      'Hypertonic saline to raise Na⁺ by 12 mmol/L in 24 h',
    ],
    answer: 1,
    explanation:
      'ATA 2014: IV levothyroxine 200–400 µg loading, then 1.6 µg/kg/day × 0.75 IV; consider adding IV liothyronine; stress-dose hydrocortisone until coexisting adrenal insufficiency is excluded (thyroid hormone accelerates cortisol clearance). In-hospital mortality is about 30%, higher with older age and need for vasopressors.',
    why: {
      0: 'Gut oedema makes oral absorption unreliable.',
      2: 'Repeated high doses risk myocardial ischaemia and arrhythmia.',
      3: 'Peripheral vasodilation from active warming can cause cardiovascular collapse.',
      4: 'That exceeds safe correction limits; hyponatraemia improves with thyroid hormone.',
    },
    refs: ['ata2014', 'ono2017'],
  },
  {
    id: 'te-6',
    module: 'thyroid-emergencies',
    stem: 'Why is hydrocortisone (e.g. 300 mg IV, then 100 mg every 8 h) part of standard thyroid-storm treatment?',
    options: [
      'It reduces T4→T3 conversion and covers relative adrenal insufficiency',
      'It blocks thyroid hormone synthesis',
      'It is the main antipyretic',
      'It prevents iodine-induced thyrotoxicosis',
      'It replaces the need for a β-blocker',
    ],
    answer: 0,
    explanation:
      'Glucocorticoids inhibit peripheral T4→T3 conversion, may have direct effects in Graves disease, and treat the relative adrenal insufficiency of severe thyrotoxicosis (cortisol clearance is accelerated). Taper once the patient stabilises.',
    refs: ['ata2016', 'satoh2016'],
  },

  /* ------------------------------------------------------------------ Thyroid */
  {
    id: 'th-1',
    module: 'thyroid',
    stem: 'A 38-year-old has palpitations and weight loss. TSH < 0.01 mU/L, FT4 1.5 ng/dL (normal), total T3 290 ng/dL (high). Interpretation?',
    options: ['Subclinical hyperthyroidism', 'T3-toxicosis', 'Central hypothyroidism', 'Non-thyroidal illness', 'TSH-secreting adenoma'],
    answer: 1,
    explanation:
      'Suppressed TSH with normal FT4 is only "subclinical" if T3 is also normal. Always measure T3 when TSH is suppressed and FT4 is normal: T3-toxicosis occurs in early Graves disease and toxic nodular goitre.',
    why: { 0: 'Subclinical hyperthyroidism requires a normal T3 as well as FT4.', 4: 'A TSH-secreting adenoma has a normal or high TSH with high FT4.' },
    refs: ['ata2016'],
  },
  {
    id: 'th-2',
    module: 'thyroid',
    stem: 'After surgery for a non-functioning macroadenoma: TSH 1.2 mU/L, FT4 0.5 ng/dL (low), 08:00 cortisol 2.1 µg/dL. What is the correct sequence?',
    options: [
      'Start levothyroxine and titrate to TSH 1–2 mU/L',
      'Start hydrocortisone first, then levothyroxine titrated to FT4 in the upper half of the reference range',
      'Repeat TFTs in 6 weeks; TSH is normal',
      'Start levothyroxine first, then hydrocortisone',
      'TRH stimulation test before any treatment',
    ],
    answer: 1,
    explanation:
      'A normal TSH with low FT4 is inappropriate — central hypothyroidism. TSH cannot guide dosing; titrate to FT4 (upper half of normal). Replace glucocorticoid first: thyroid hormone increases cortisol clearance and can precipitate adrenal crisis.',
    why: {
      0: 'TSH is uninformative in central hypothyroidism.',
      3: 'Levothyroxine before hydrocortisone can precipitate adrenal crisis.',
    },
    refs: ['fleseriu2016'],
  },
  {
    id: 'th-3',
    module: 'thyroid',
    stem: 'A 74-year-old has fatigue; TSH 8.2 mU/L on two occasions 3 months apart, FT4 normal, TPO antibodies positive. Best management?',
    options: [
      'Levothyroxine 50 µg for the fatigue',
      'No levothyroxine; recheck TSH periodically',
      'Levothyroxine because TPO antibodies are positive',
      'Combined levothyroxine + liothyronine',
      'Radioiodine uptake scan',
    ],
    answer: 1,
    explanation:
      'In TRUST (737 adults ≥ 65 y, TSH 4.6–19.9 mU/L) levothyroxine gave no benefit for hypothyroid symptoms or tiredness. The BMJ Rapid Recommendation advises against thyroid hormone for most adults with subclinical hypothyroidism; it does not apply to TSH > 20 mU/L or to women trying to conceive or pregnant.',
    why: {
      0: 'No symptomatic benefit in randomised data.',
      2: 'TPO positivity predicts progression to overt disease but does not make treatment beneficial now.',
    },
    refs: ['trust2017', 'bmj2019'],
  },
  {
    id: 'th-4',
    module: 'thyroid',
    stem: 'A 34-year-old nurse is thyrotoxic without goitre: TSH < 0.01, FT4 high, 24-h radioiodine uptake 1%, serum thyroglobulin undetectable. Diagnosis?',
    options: ['Graves disease', 'Painless thyroiditis', 'Exogenous thyroid hormone', 'Toxic multinodular goitre', 'Iodine-induced thyrotoxicosis'],
    answer: 2,
    explanation:
      'Low uptake means the gland is not making hormone: thyroiditis, iodine excess or exogenous hormone. Thyroglobulin separates them — it is high when the gland leaks (thyroiditis, iodine-induced) and suppressed when the hormone comes from outside.',
    why: {
      0: 'Graves disease has high, diffuse uptake.',
      1: 'Thyroiditis has low uptake but high thyroglobulin.',
      4: 'Iodine-induced thyrotoxicosis has a high thyroglobulin.',
    },
    refs: ['ata2016'],
  },
  {
    id: 'th-5',
    module: 'thyroid',
    stem: 'A woman with Graves disease, euthyroid on methimazole 5 mg/day for 18 months, has a positive pregnancy test at 5 weeks. Best next step?',
    options: [
      'Continue methimazole unchanged',
      'Consider stopping the antithyroid drug with close thyroid-function monitoring; if treatment is needed in the first trimester, use PTU',
      'Radioiodine now',
      'Double the methimazole dose',
      'Block-and-replace with levothyroxine',
    ],
    answer: 1,
    explanation:
      'Methimazole exposure in gestational weeks 6–10 carries a risk of embryopathy (aplasia cutis, choanal/oesophageal atresia); PTU carries a smaller risk. ATA 2026 (unchanged in principle from 2017): a woman euthyroid on a low dose for months can often stop with close monitoring; if a drug is needed in the first trimester (ideally from before conception), use PTU at the lowest effective dose. Check TFTs every 2–4 weeks in the first half of pregnancy; aim for FT4 at or just above the upper reference limit.',
    why: {
      0: 'Continuing MMI through organogenesis risks embryopathy.',
      2: 'Radioiodine is contraindicated in pregnancy.',
      4: 'Block-and-replace overtreats the fetus: antithyroid drugs cross the placenta, levothyroxine much less.',
    },
    refs: ['ata2026preg', 'athanasiadou2026'],
  },
  {
    id: 'th-6',
    module: 'thyroid',
    stem: 'A woman on levothyroxine 100 µg daily for Hashimoto hypothyroidism has a positive home pregnancy test. What should she do now?',
    options: [
      'Nothing until the first antenatal TSH',
      'Increase the dose by 20–30% (e.g. two extra doses per week) and check TSH every 4 weeks until mid-gestation',
      'Stop levothyroxine',
      'Switch to liothyronine',
      'Halve the dose',
    ],
    answer: 1,
    explanation:
      'Requirements rise from 4–6 weeks of gestation, and the fetal brain depends on maternal T4 in the first trimester. ATA 2026: increase by 20–30% at a positive test (or a double dose on two days each week); by week 20 about 50% more may be needed. Target TSH 0.5–2.5 mU/L, check TFTs every 4 weeks until mid-gestation and once near 30 weeks, and return to the pre-pregnancy dose after delivery with a check at 6 weeks.',
    why: { 3: 'The fetal brain uses maternal T4, converted locally; T3 does not substitute.' },
    refs: ['ata2026preg', 'athanasiadou2026'],
  },
  {
    id: 'th-7',
    module: 'thyroid',
    stem: 'Ultrasound: 1.3-cm solid (2 points), hypoechoic (2), wider-than-tall (0), smooth margins (0), no echogenic foci (0) — ACR TI-RADS 4 points (TR4). TSH normal. Next step?',
    options: ['FNA now', 'Ultrasound surveillance; FNA if it reaches 1.5 cm or features change', 'Lobectomy', 'No follow-up needed', 'Radionuclide scan'],
    answer: 1,
    explanation:
      'ACR TI-RADS thresholds: TR3 — FNA ≥ 2.5 cm, follow ≥ 1.5 cm; TR4 — FNA ≥ 1.5 cm, follow ≥ 1.0 cm; TR5 — FNA ≥ 1.0 cm, follow ≥ 0.5 cm. A 1.3-cm TR4 nodule is followed (at about 1, 2, 3 and 5 years).',
    why: { 0: 'TR4 needs ≥ 1.5 cm for FNA.', 4: 'Radionuclide scanning is for nodules with a low TSH.' },
    refs: ['tirads2017'],
  },
  {
    id: 'th-8',
    module: 'thyroid',
    stem: 'A 29-year-old taking biotin 10 mg/day for hair loss has TSH 0.05 mU/L, FT4 3.1 ng/dL and a "positive" TRAb, yet feels well with HR 68. Next step?',
    options: [
      'Start methimazole for Graves disease',
      'Stop biotin and repeat after a washout, or use an assay without streptavidin–biotin',
      'Radioiodine uptake scan',
      'Thyroid ultrasound',
      'Propranolol and recheck in 6 weeks',
    ],
    answer: 1,
    explanation:
      'In streptavidin–biotin immunoassays, excess biotin falsely lowers sandwich-assay results (TSH) and falsely raises competitive-assay results (FT4, FT3, TRAb) — a perfect Graves mimic. In healthy adults taking 10 mg/day, 9 of 23 biotinylated assays were affected. Clinical–laboratory discordance should trigger a supplement history; heterophile antibodies and macro-TSH are other culprits.',
    why: { 0: 'Treating an artefact exposes the patient to drug toxicity for nothing.' },
    refs: ['li2017'],
  },
  {
    id: 'th-9',
    module: 'thyroid',
    stem: 'A 33-year-old with two miscarriages is planning another pregnancy. TSH 2.1 mU/L, FT4 normal, TPO antibodies strongly positive. What do you advise?',
    options: [
      'Levothyroxine 50 µg daily to improve the chance of a live birth',
      'No levothyroxine; check TSH every 3–6 months before conception and once pregnancy is confirmed',
      'Selenium supplements',
      'Low-dose prednisolone',
      'Repeat TPO antibodies each month',
    ],
    answer: 1,
    explanation:
      'In TABLET (952 euthyroid TPO-positive women with miscarriage or infertility), levothyroxine 50 µg gave the same live-birth rate as placebo (37.4% vs 37.9%). ATA 2026 and RCOG 2025 therefore advise against levothyroxine here. Antibodies still predict hypothyroidism (7–9% develop it before or during pregnancy), so monitor TSH.',
    why: { 0: 'No benefit in the largest placebo-controlled trial.', 4: 'Antibody titres do not change management; TSH does.' },
    refs: ['tablet2019', 'ata2026preg', 'athanasiadou2026'],
  },
  {
    id: 'th-10',
    module: 'thyroid',
    stem: 'At 24 weeks, a pregnant woman not on treatment has TSH 6.1 mU/L (laboratory upper limit 4.0) with normal FT4, confirmed on repeat. Under ATA 2026, what is appropriate?',
    options: [
      'Start levothyroxine 1.6 µg/kg',
      'Start levothyroxine only if TPO antibodies are positive',
      'No levothyroxine; recheck TSH every 4–6 weeks and treat if TSH exceeds 10 mU/L or FT4 falls',
      'Liothyronine 5 µg twice daily',
      'Deliver early',
    ],
    answer: 2,
    explanation:
      'ATA 2026 separates profound subclinical hypothyroidism (TSH > 10 mU/L: treat) from mild disease. Mild subclinical hypothyroidism found in the first trimester may be treated after confirmation; found later, it is monitored every 4–6 weeks. TPO status no longer decides treatment.',
    why: {
      0: 'Full replacement is for overt hypothyroidism.',
      1: 'TPO positivity no longer determines treatment of subclinical hypothyroidism under ATA 2026.',
      3: 'Liothyronine is not recommended in pregnancy — the fetal brain depends on maternal T4.',
    },
    refs: ['ata2026preg', 'athanasiadou2026'],
  },

  /* ------------------------------------------------------------------ Adrenal insufficiency */
  {
    id: 'ad-1',
    module: 'adrenal',
    stem: 'A 42-year-old with known Addison disease has vomited for 12 h. BP 78/40 mmHg, Na⁺ 128, K⁺ 5.6 mmol/L, glucose 61 mg/dL. Immediate management?',
    options: [
      'Cosyntropin test before giving steroids',
      'Hydrocortisone 100 mg IV/IM now, then 200 mg/24 h (infusion or 50 mg every 6 h), 1 L isotonic saline in the first hour, and glucose',
      'Dexamethasone 4 mg IV',
      'Fludrocortisone 0.1 mg orally',
      'Oral hydrocortisone 40 mg',
    ],
    answer: 1,
    explanation:
      'Adrenal crisis: never delay hydrocortisone for tests (draw cortisol/ACTH only if it causes no delay). At ≥ 50 mg/day hydrocortisone saturates the mineralocorticoid receptor, so fludrocortisone is unnecessary acutely. Treat the trigger, taper to oral replacement over 1–3 days once stable, then re-educate on sick-day rules and the emergency injection kit.',
    why: {
      0: 'Diagnosis is known; testing delays life-saving treatment.',
      2: 'Dexamethasone lacks mineralocorticoid activity; hydrocortisone is the drug of choice.',
      4: 'Vomiting makes oral therapy unreliable.',
    },
    refs: ['bornstein2016', 'arlt2016'],
  },
  {
    id: 'ad-2',
    module: 'adrenal',
    stem: 'A 30-minute cortisol after 250 µg cosyntropin is 16.1 µg/dL (444 nmol/L), measured with the Roche Elecsys Cortisol II assay. Interpretation?',
    options: [
      'Adrenal insufficiency — the cut-off is 18 µg/dL',
      'Normal response — the assay-specific cut-off is about 14.6 µg/dL (≈ 400 nmol/L)',
      'Indeterminate — repeat a 1 µg test',
      'Cannot be interpreted without ACTH',
      'Invalid unless performed at 08:00',
    ],
    answer: 1,
    explanation:
      'The classic 18 µg/dL cut-off was derived with older polyclonal immunoassays. Newer monoclonal immunoassays and LC-MS/MS read lower, with 30-min cut-offs of about 14.5–15 µg/dL; applying 18 µg/dL overdiagnoses adrenal insufficiency. Know your laboratory’s assay.',
    why: { 0: '18 µg/dL applies to legacy polyclonal assays and overcalls AI on newer ones.', 4: 'The high-dose cosyntropin test can be performed at any time of day.' },
    refs: ['javorsky2021', 'bornstein2016'],
  },
  {
    id: 'ad-3',
    module: 'adrenal',
    stem: 'A woman with primary adrenal insufficiency on hydrocortisone 15 + 5 mg has salt craving, orthostatic dizziness, K⁺ 5.4 mmol/L and plasma renin above the reference range. Best change?',
    options: [
      'Increase hydrocortisone to 40 mg/day',
      'Start or increase fludrocortisone (typically 50–100 µg/day), titrated to BP, K⁺ and renin in the upper-normal range',
      'Add DHEA',
      'Restrict dietary salt',
      'Switch to dexamethasone',
    ],
    answer: 1,
    explanation:
      'Primary AI destroys the zona glomerulosa too, so mineralocorticoid must be replaced. Titrate fludrocortisone to symptoms, BP (including standing), K⁺ and renin in the upper-normal range; do not restrict salt.',
    why: { 0: 'Glucocorticoid over-replacement harms bone and metabolism and does not fix mineralocorticoid deficiency.', 4: 'Dexamethasone has no mineralocorticoid activity.' },
    refs: ['bornstein2016'],
  },
  {
    id: 'ad-4',
    module: 'adrenal',
    stem: 'After 9 months of prednisolone for polymyalgia, a patient has tapered to 5 mg/day. An 08:00 cortisol, with prednisolone held for 24 h, is 7.4 µg/dL (204 nmol/L). Per the 2024 ESE/ES guideline, what next?',
    options: [
      'HPA axis recovered — stop prednisolone',
      'Continue a physiological dose and repeat morning cortisol in weeks to months',
      'Lifelong glucocorticoid replacement',
      'A cosyntropin test is mandatory now',
      'Switch to dexamethasone 0.5 mg and stop in a week',
    ],
    answer: 1,
    explanation:
      'Morning cortisol after holding the glucocorticoid ≥ 24 h: > 10 µg/dL (> 300 nmol/L) — recovered, stop; 5–10 µg/dL (150–300) — continue a physiological dose and repeat in weeks to months; < 5 µg/dL (< 150) — continue and repeat in months. Do not test while the patient is on supraphysiological doses.',
    why: { 0: 'Recovery needs > 10 µg/dL.', 2: 'Recovery is still likely; retest rather than commit to lifelong therapy.' },
    refs: ['giai2024'],
  },
  {
    id: 'ad-5',
    module: 'adrenal',
    stem: 'A patient on hydrocortisone replacement has gastroenteritis with repeated vomiting at home. What should they do?',
    options: [
      'Double the oral dose and wait',
      'Inject hydrocortisone 100 mg IM from the emergency kit and seek urgent care',
      'Skip doses until vomiting stops',
      'Double the fludrocortisone',
      'Oral rehydration only',
    ],
    answer: 1,
    explanation:
      'Sick-day rule 1: increase (double) the oral glucocorticoid dose for fever or illness needing bed rest or antibiotics. Rule 2: if vomiting or unable to take tablets, inject 100 mg hydrocortisone IM and go to hospital. Every patient needs an emergency card and an injection kit, and their family should know how to use it.',
    refs: ['simpson2020', 'arlt2016'],
  },
  {
    id: 'ad-6',
    module: 'adrenal',
    stem: 'A patient taking prednisolone 5 mg each morning has a cortisol of 15 µg/dL drawn 4 h after the dose. Interpretation?',
    options: [
      'HPA axis has recovered',
      'Uninterpretable: prednisolone cross-reacts with cortisol immunoassays — repeat ≥ 24 h after the last dose',
      'Cushing syndrome',
      'Adrenal insufficiency excluded for life',
      'Measure ACTH instead; cortisol is never useful',
    ],
    answer: 1,
    explanation:
      'Prednisolone (and hydrocortisone, by definition) is measured by cortisol immunoassays; dexamethasone is not. Hold the morning glucocorticoid dose for at least 24 h before an 08:00–09:00 cortisol.',
    refs: ['giai2024'],
  },
  {
    id: 'ad-7',
    module: 'adrenal',
    stem: 'Which finding points to secondary (pituitary) rather than primary adrenal insufficiency?',
    options: [
      'Hyperkalaemia',
      'Skin hyperpigmentation',
      'Hyponatraemia with normal potassium, pale skin and other pituitary deficits',
      'Salt craving',
      'Very high plasma renin',
    ],
    answer: 2,
    explanation:
      'In secondary AI the renin–angiotensin–aldosterone system is intact: no hyperkalaemia, no salt craving, no need for fludrocortisone. Hyponatraemia arises from cortisol deficiency removing the brake on AVP (an SIAD-like picture). Hyperpigmentation needs ACTH/POMC excess — primary AI.',
    refs: ['bornstein2016', 'fleseriu2016'],
  },
  {
    id: 'ad-8',
    module: 'adrenal',
    stem: 'A patient taking prednisolone 7.5 mg/day for 2 years needs an elective hemicolectomy under general anaesthesia. Glucocorticoid plan?',
    options: [
      'Usual dose only',
      'Hydrocortisone 100 mg IV at induction, then 200 mg/24 h (infusion or 50 mg every 6 h) until eating, then double the usual oral dose for about 48 h before returning to baseline',
      'Stop prednisolone a week before surgery',
      'Methylprednisolone 1 g IV',
      'Test the HPA axis first and operate only if it is normal',
    ],
    answer: 1,
    explanation:
      'Two years of supraphysiological glucocorticoid: assume HPA suppression. ESE/ES 2024 stress dosing for major surgery: hydrocortisone 100 mg IV at induction, then 200 mg/24 h; double the oral dose for 48 h postoperatively (longer if complicated). No increase is needed if the patient already takes ≥ hydrocortisone 200 mg, prednisolone 50 mg or dexamethasone 6–8 mg daily.',
    why: { 2: 'Abrupt cessation risks adrenal crisis.', 4: 'Testing on supraphysiological glucocorticoid is uninformative — treat as suppressed.' },
    refs: ['giai2024'],
  },

  /* ------------------------------------------------------------------ Adrenal masses */
  {
    id: 'am-1',
    module: 'adrenal-masses',
    stem: 'A 3.1-cm right adrenal mass is found on CT for abdominal pain: homogeneous, unenhanced attenuation 6 HU. What does the 2023 ESE/ENSAT guideline recommend?',
    options: [
      'Repeat CT in 6–12 months for growth',
      'No further imaging; hormonal work-up with a 1-mg dexamethasone suppression test and metanephrines',
      'Adrenalectomy because it is > 3 cm',
      'FDG-PET',
      'CT-guided biopsy',
    ],
    answer: 1,
    explanation:
      'A homogeneous mass ≤ 10 HU on unenhanced CT is benign regardless of size — no follow-up imaging. Only lesions > 4 cm that are inhomogeneous or > 20 HU carry enough malignancy risk that surgery is usual. Every patient needs a clinical and hormonal assessment: 1-mg DST (cut-off 1.8 µg/dL / 50 nmol/L) and plasma or urine metanephrines; aldosterone/renin if hypertensive or hypokalaemic.',
    why: {
      0: 'Benign-appearing lesions need no imaging follow-up.',
      2: 'Size alone, below 4 cm and with benign features, is not an indication.',
      4: 'Biopsy is rarely useful and must never precede exclusion of pheochromocytoma.',
    },
    refs: ['fassnacht2023'],
  },
  {
    id: 'am-2',
    module: 'adrenal-masses',
    stem: 'The same patient’s 1-mg DST cortisol is 3.2 µg/dL (88 nmol/L). No Cushingoid features; has hypertension and type 2 diabetes. Interpretation?',
    options: [
      'Overt Cushing syndrome — urgent adrenalectomy',
      'Mild autonomous cortisol secretion: treat comorbidities; consider adrenalectomy individually',
      'Normal — the cut-off is 5 µg/dL',
      'Start metyrapone',
      'Ignore; repeat DST in 5 years',
    ],
    answer: 1,
    explanation:
      'Post-DST cortisol > 1.8 µg/dL without overt Cushing signs = mild autonomous cortisol secretion (MACS), associated with cardiometabolic morbidity and mortality. Screen and treat hypertension, diabetes, dyslipidaemia and osteoporosis; with relevant comorbidities, discuss adrenalectomy individually.',
    refs: ['fassnacht2023'],
  },
  {
    id: 'am-3',
    module: 'adrenal-masses',
    stem: 'A 45-year-old with paroxysmal headaches, on amitriptyline, has plasma normetanephrine 1.4× the upper limit (drawn seated); metanephrine is normal. Next step?',
    options: [
      'CT/MRI to localise',
      'Repeat plasma free metanephrines supine after 30 min rest (stopping the tricyclic if safe), or measure 24-h urine fractionated metanephrines',
      'Start phenoxybenzamine',
      'MIBG scan',
      'Reassure: tricyclics do not affect metanephrines',
    ],
    answer: 1,
    explanation:
      'Mild normetanephrine elevations are usually false positives. Seated sampling and drugs that block noradrenaline reuptake (tricyclics, SNRIs), MAO inhibitors, levodopa and phenoxybenzamine raise normetanephrine. Elevations ≥ 3× the upper limit, or of more than one metabolite, make PPGL likely. Image only after biochemical confirmation.',
    why: { 0: 'Imaging before biochemical confirmation finds incidentalomas, not answers.', 4: 'Tricyclics are a classic cause of false-positive normetanephrine.' },
    refs: ['lenders2014'],
  },
  {
    id: 'am-4',
    module: 'adrenal-masses',
    stem: 'Which statement about preparation for pheochromocytoma surgery is correct?',
    options: [
      'Start a β-blocker first, then an α-blocker',
      'All functional PPGL need α-blockade for 7–14 days with liberal salt and fluid; add a β-blocker only after α-blockade if tachycardic',
      'Normotensive patients need no blockade',
      'Phenoxybenzamine reduced complications compared with doxazosin in PRESCRIPT',
      'Calcium-channel blockers are contraindicated',
    ],
    answer: 1,
    explanation:
      'Endocrine Society 2014: α-blockade for 7–14 days for every hormonally functional PPGL, with a high-sodium diet and fluids. PRESCRIPT (n = 134): time outside BP targets was similar with phenoxybenzamine and doxazosin (11.1% vs 12.2%); phenoxybenzamine lowered a haemodynamic instability score, but 30-day cardiovascular complications were similar.',
    why: {
      0: 'Unopposed α-stimulation can trigger a hypertensive crisis.',
      2: 'Normotensive tumours still release catecholamines at induction and handling.',
      3: 'Complications did not differ (8.8% vs 6.9%).',
      4: 'They are acceptable add-ons or alternatives.',
    },
    refs: ['lenders2014', 'prescript2020'],
  },
  {
    id: 'am-5',
    module: 'adrenal-masses',
    stem: 'According to the 2025 Endocrine Society guideline, who should be screened for primary aldosteronism?',
    options: ['Only resistant hypertension', 'Only hypertension with hypokalaemia', 'All adults with hypertension', 'Only hypertension with an adrenal incidentaloma', 'Only hypertension diagnosed before 40'],
    answer: 2,
    explanation:
      'PA is common and under-diagnosed, and causes more cardiovascular and renal damage than BP alone predicts. The 2025 guideline recommends screening everyone with hypertension (aldosterone, renin, aldosterone-to-renin ratio) and PA-specific treatment: surgery for unilateral disease after CT and adrenal vein sampling, otherwise a mineralocorticoid receptor antagonist.',
    why: { 1: 'Most patients with PA are normokalaemic.' },
    refs: ['adler2025'],
  },
  {
    id: 'am-6',
    module: 'adrenal-masses',
    stem: 'A patient with bilateral primary aldosteronism starts spironolactone 25 mg. Which marker best shows adequate mineralocorticoid-receptor blockade?',
    options: ['Potassium above 5.5 mmol/L', 'Renin rising out of the suppressed range, with BP and K⁺ control', 'Aldosterone falling to normal', 'Aldosterone-to-renin ratio below 20', 'None — a fixed dose is used'],
    answer: 1,
    explanation:
      'The 2025 guideline suggests titrating the MRA (spironolactone preferred) to raise renin: persistently suppressed renin signals ongoing mineralocorticoid excess. Aldosterone rises on MRA therapy and is not a target.',
    refs: ['adler2025'],
  },

  /* ------------------------------------------------------------------ Cushing */
  {
    id: 'cu-1',
    module: 'cushing',
    stem: 'A 28-year-old taking a combined oral contraceptive has a 1-mg DST cortisol of 3.4 µg/dL (94 nmol/L); two late-night salivary cortisols are normal. Interpretation?',
    options: [
      'Cushing syndrome confirmed',
      'Probable false-positive DST: oestrogen raises cortisol-binding globulin — rely on salivary/urine cortisol or repeat the DST 6 weeks off oestrogen',
      'Proceed to ACTH and pituitary MRI',
      'Pseudo-Cushing syndrome',
      'Rapid dexamethasone metabolism caused by the pill',
    ],
    answer: 1,
    explanation:
      'Oral oestrogen raises CBG and total serum cortisol, causing false-positive DSTs. Rapid dexamethasone clearance comes from CYP3A4 inducers (carbamazepine, phenytoin, rifampicin). Confirm hypercortisolism with concordant tests before any localisation.',
    why: { 2: 'Localising before confirming hypercortisolism finds incidentalomas.', 4: 'That mechanism belongs to CYP3A4 inducers.' },
    refs: ['nieman2008'],
  },
  {
    id: 'cu-2',
    module: 'cushing',
    stem: 'ACTH-dependent Cushing syndrome is confirmed (ACTH 68 pg/mL). Pituitary MRI shows a 4-mm lesion. Next step?',
    options: ['Transsphenoidal surgery now', 'Bilateral inferior petrosal sinus sampling', 'Whole-body CT first', 'High-dose DST alone to decide', 'Bilateral adrenalectomy'],
    answer: 1,
    explanation:
      'Pituitary Society 2021: lesions < 6 mm → IPSS for all; ≥ 10 mm with concordant dynamic testing → IPSS not needed; 6–9 mm → expert opinions differ. A central-to-peripheral ACTH ratio ≥ 2 at baseline or ≥ 3 after CRH/desmopressin indicates a pituitary source. IPSS localises — it must never be used to diagnose hypercortisolism.',
    why: { 0: 'Small pituitary incidentalomas are common; a 4-mm lesion may not be the source.' },
    refs: ['fleseriu2021'],
  },
  {
    id: 'cu-3',
    module: 'cushing',
    stem: 'Two days after transsphenoidal surgery for Cushing disease, morning cortisol is 1.2 µg/dL (33 nmol/L). Interpretation?',
    options: [
      'Surgical failure',
      'Likely remission — start glucocorticoid replacement until the axis recovers and monitor long term for recurrence',
      'Start fludrocortisone',
      'Await 24-h urine cortisol before giving replacement',
      'Cure is guaranteed; discharge from follow-up',
    ],
    answer: 1,
    explanation:
      'Remission is typically defined as postoperative cortisol < 2 µg/dL (< 55 nmol/L) — achieved by experienced surgeons in about 80% of microadenomas and 60% of macroadenomas. Replace glucocorticoid until recovery; screen for recurrence (late-night salivary cortisol) lifelong. Consider extended (30-day) postoperative thromboprophylaxis.',
    refs: ['fleseriu2021'],
  },
  {
    id: 'cu-4',
    module: 'cushing',
    stem: 'A man on ritonavir-boosted HIV therapy develops Cushingoid features after starting inhaled fluticasone. 08:00 cortisol 0.9 µg/dL, ACTH low. Explanation?',
    options: [
      'Cushing disease',
      'Cortisol-secreting adrenal adenoma',
      'Iatrogenic Cushing syndrome: CYP3A4 inhibition raises systemic fluticasone, suppressing ACTH and endogenous cortisol',
      'Ectopic ACTH',
      'Laboratory error',
    ],
    answer: 2,
    explanation:
      'Exogenous glucocorticoid excess (any route) gives Cushingoid features with low ACTH and low cortisol. Strong CYP3A4 inhibitors (ritonavir, cobicistat, itraconazole) magnify exposure to inhaled, nasal and injected steroids. Switch to a less CYP3A4-dependent steroid and plan for adrenal insufficiency on withdrawal.',
    refs: ['giai2024'],
  },
  {
    id: 'cu-5',
    module: 'cushing',
    stem: 'Which patient should be tested for Cushing syndrome?',
    options: [
      'Anyone with obesity',
      'A 32-year-old with hypertension, osteoporosis and new diabetes, plus easy bruising and proximal weakness',
      'Every patient with type 2 diabetes',
      'Hirsutism with regular cycles alone',
      'A patient on prednisolone 30 mg/day with Cushingoid features',
    ],
    answer: 1,
    explanation:
      'Test people with features unusual for age (osteoporosis or hypertension in the young), multiple progressive features — especially the discriminating ones: easy bruising, facial plethora, proximal myopathy, wide purple striae — children with rising weight and falling height percentile, and adrenal incidentalomas. Exclude exogenous glucocorticoids first.',
    why: { 0: 'Low pre-test probability means most positives are false positives.', 4: 'The cause is already evident — iatrogenic.' },
    refs: ['nieman2008'],
  },
  {
    id: 'cu-6',
    module: 'cushing',
    stem: 'A 58-year-old smoker has 3 weeks of weakness and oedema: K⁺ 2.4 mmol/L, glucose 320 mg/dL, urine cortisol 12× normal, ACTH 310 pg/mL. Priority alongside localisation?',
    options: [
      'Wait for tumour localisation before any treatment',
      'Control cortisol fast (oral metyrapone or osilodrostat; IV etomidate if critically ill), correct K⁺ (with spironolactone), and give infection and thrombosis prophylaxis',
      'Transsphenoidal surgery',
      'High-dose dexamethasone',
      'Mifepristone as first-line',
    ],
    answer: 1,
    explanation:
      'Severe hypercortisolism kills through infection (including Pneumocystis), thrombosis, hypokalaemia and hyperglycaemia. Steroidogenesis inhibitors act within hours to days; bilateral adrenalectomy is the rescue if medical control fails. Mifepristone blocks the glucocorticoid receptor but raises cortisol, worsening mineralocorticoid-driven hypokalaemia, and cortisol can no longer be used to monitor.',
    refs: ['fleseriu2021', 'nieman2008'],
  },

  /* ------------------------------------------------------------------ Calcium */
  {
    id: 'ca-1',
    module: 'calcium',
    stem: 'A 40-year-old has calcium 10.9 mg/dL (ULN 10.2), PTH 58 pg/mL, 25-OH-D 32 ng/mL, eGFR 95. 24-h urine calcium 62 mg; calcium/creatinine clearance ratio 0.006. Her father had a "failed" parathyroidectomy. Next step?',
    options: ['Parathyroidectomy', 'CASR genetic testing; no surgery', 'Sestamibi scan', 'Cinacalcet', 'Bisphosphonate'],
    answer: 1,
    explanation:
      'A Ca/Cr clearance ratio < 0.01 points to familial hypocalciuric hypercalcaemia (0.01–0.02 grey zone; > 0.02 favours PHPT). FHH is benign, and parathyroidectomy does not correct it — hence the father’s "failed" surgery. Confirm with CASR (or GNA11/AP2S1) testing and family screening.',
    why: { 0: 'Hypercalcaemia persists after surgery in FHH.', 2: 'Imaging localises PHPT after the diagnosis and surgical decision — it never makes the diagnosis.' },
    refs: ['bilezikian2022'],
  },
  {
    id: 'ca-2',
    module: 'calcium',
    stem: 'A woman with metastatic squamous lung cancer is confused: calcium 14.8 mg/dL, PTH 6 pg/mL, PTHrP high, creatinine 1.9 mg/dL (baseline 0.9). Best initial regimen?',
    options: [
      'Furosemide 80 mg IV, then saline',
      'IV isotonic saline + calcitonin (works in hours, fades by ~48 h) + denosumab (or IV bisphosphonate)',
      'Zoledronic acid alone and recheck in a week',
      'Glucocorticoids',
      'Cinacalcet',
    ],
    answer: 1,
    explanation:
      'Endocrine Society 2023: denosumab or an IV bisphosphonate for all (strong); denosumab suggested over a bisphosphonate; for severe hypercalcaemia, start with calcitonin plus an antiresorptive because bisphosphonates take 2–4 days. Denosumab is not renally cleared but causes more hypocalcaemia — check vitamin D and calcium afterwards. Treating the cancer prevents recurrence.',
    why: {
      0: 'Loop diuretics before volume repletion worsen hypovolaemia and AKI.',
      2: 'Too slow alone for severe, symptomatic hypercalcaemia.',
      3: 'Glucocorticoids treat calcitriol-mediated (lymphoma, granulomatous) hypercalcaemia, not PTHrP.',
      4: 'Calcimimetics are for parathyroid carcinoma.',
    },
    refs: ['elhajj2023'],
  },
  {
    id: 'ca-3',
    module: 'calcium',
    stem: 'A 62-year-old woman with asymptomatic PHPT: calcium 10.6 mg/dL (ULN 10.2), eGFR 78, 24-h urine calcium 210 mg, no stones on imaging. DXA T-scores: spine −1.8, hip −1.9, distal ⅓ radius −2.7. Is surgery indicated?',
    options: [
      'No — calcium is < 1 mg/dL above the upper limit',
      'Yes — a T-score ≤ −2.5 at any site, including the distal ⅓ radius',
      'No — the radius does not count',
      'Yes — she is over 50',
      'No — a fragility fracture is required',
    ],
    answer: 1,
    explanation:
      'Fifth International Workshop (2022) — any one criterion: calcium > 1 mg/dL above ULN; T-score ≤ −2.5 at spine, hip, femoral neck or distal ⅓ radius, or vertebral fracture on imaging; eGFR < 60; 24-h urine calcium > 250 mg (women) / > 300 mg (men); nephrolithiasis or nephrocalcinosis; age < 50. Surgery is also reasonable without criteria in suitable patients — it is the only cure.',
    why: { 2: 'PTH preferentially thins cortical bone — the distal radius is the most sensitive site.', 3: 'The age criterion is < 50.' },
    refs: ['bilezikian2022'],
  },
  {
    id: 'ca-4',
    module: 'calcium',
    stem: 'A day after total thyroidectomy: perioral tingling, carpopedal spasm, corrected calcium 6.9 mg/dL (1.72 mmol/L), QTc 510 ms. Immediate treatment?',
    options: [
      'Oral calcium carbonate 1 g',
      '10–20 mL 10% calcium gluconate in 50–100 mL 5% dextrose IV over 10 min with ECG monitoring, then a calcium gluconate infusion; check magnesium; start calcitriol',
      '10 mL 10% calcium chloride IV push via a peripheral cannula',
      'Calcitriol alone',
      'Sodium bicarbonate first',
    ],
    answer: 1,
    explanation:
      'SfE 2016: severe = < 1.9 mmol/L (7.6 mg/dL) and/or symptomatic. Bolus, repeat until symptoms settle, then infuse 100 mL 10% calcium gluconate in 1 L saline or dextrose at 50–100 mL/h (≈ 40–85 mg elemental calcium/h), titrated to calcium. Correct magnesium; add calcitriol 0.25–0.5 µg/day for hypoparathyroidism. A PTH > 10 pg/mL 12–24 h after thyroidectomy virtually excludes long-term hypoparathyroidism.',
    why: {
      2: 'Calcium chloride contains ~3× the calcium per mL and causes tissue necrosis if it extravasates — central line only (or cardiac arrest).',
      4: 'Alkalinisation lowers ionised calcium and precipitates with calcium.',
    },
    refs: ['turner2016', 'khan2022'],
  },
  {
    id: 'ca-5',
    module: 'calcium',
    stem: 'A patient on long-term omeprazole has calcium 7.1 mg/dL, PTH 12 pg/mL (inappropriately low) and magnesium 0.6 mg/dL. Calcium infusions fail to hold the calcium. Next step?',
    options: ['Increase the calcium infusion', 'Replace magnesium IV and stop or change the PPI', 'Start teriparatide', 'High-dose calcitriol', 'Parathyroid autoantibodies'],
    answer: 1,
    explanation:
      'Severe hypomagnesaemia suppresses PTH secretion and causes PTH resistance; calcium will not hold until magnesium is replaced. Proton-pump inhibitors reduce intestinal magnesium absorption.',
    refs: ['turner2016'],
  },
  {
    id: 'ca-6',
    module: 'calcium',
    stem: 'A 46-year-old with hilar lymphadenopathy: calcium 12.1 mg/dL, PTH 8 pg/mL, PTHrP undetectable, 25-OH-D 22 ng/mL, 1,25-(OH)₂D 98 pg/mL (high). Most effective specific therapy?',
    options: ['Zoledronic acid alone', 'Glucocorticoids', 'Vitamin D replacement for the low 25-OH-D', 'Cinacalcet', 'Parathyroidectomy'],
    answer: 1,
    explanation:
      'Granulomatous disease (and some lymphomas) express 1α-hydroxylase, making calcitriol outside PTH control. Glucocorticoids suppress it; add an antiresorptive if hypercalcaemia remains severe. Avoid vitamin D supplements and excess sunlight.',
    why: { 2: 'Vitamin D provides more substrate for unregulated calcitriol production.' },
    refs: ['elhajj2023'],
  },
  {
    id: 'ca-7',
    module: 'calcium',
    stem: 'In chronic hypoparathyroidism on calcium and calcitriol, which set of targets is correct?',
    options: [
      'Serum calcium mid-to-upper normal',
      'Serum calcium low-normal (or just below), normal phosphate and magnesium, 24-h urine calcium within the reference range',
      'Urine calcium suppressed to zero',
      'Calcium × phosphate product > 70 mg²/dL²',
      'PTH in the normal range',
    ],
    answer: 1,
    explanation:
      'Without PTH the kidney wastes calcium; pushing serum calcium high causes hypercalciuria, nephrocalcinosis, stones and CKD. Aim for low-normal calcium without symptoms, normal phosphate and magnesium, normal urine calcium and Ca × P < 55 mg²/dL². When conventional therapy is unsatisfactory, consider PTH replacement (e.g. palopegteriparatide).',
    refs: ['khan2022', 'pathway2023'],
  },
  {
    id: 'ca-8',
    module: 'calcium',
    stem: 'CKD stage 4, albumin 2.1 g/dL, total calcium 8.1 mg/dL ("corrected" 9.6 mg/dL). Best way to assess calcium status?',
    options: ['Accept the corrected calcium as normal', 'Measure ionised calcium', 'Treat as hypocalcaemia', 'Use 1.0 mg/dL per g/dL albumin instead', 'Check PTH only'],
    answer: 1,
    explanation:
      'Albumin-corrected calcium formulas misclassify calcium status often, especially in CKD, critical illness and hypoalbuminaemia. When it matters, measure ionised calcium.',
    refs: ['kenny2021'],
  },

  /* ------------------------------------------------------------------ Pituitary, sodium & water */
  {
    id: 'pi-1',
    module: 'pituitary',
    stem: 'A 34-year-old collapses with a seizure after a marathon; Na⁺ 118 mmol/L. First treatment?',
    options: [
      'Fluid restriction to 800 mL/day',
      '3% saline: 150 mL over 20 min (or 100 mL over 10 min), repeated up to twice more, aiming for a 4–6 mmol/L rise',
      '1 L 0.9% saline over 1 h',
      'Tolvaptan 15 mg',
      'Wait for urine osmolality before treating',
    ],
    answer: 1,
    explanation:
      'Severe symptoms (seizure, coma, cardiorespiratory distress) mean cerebral oedema: give hypertonic saline immediately and check Na⁺ after each bolus. A 4–6 mmol/L rise usually stops seizures; then respect the 24-h limit. In SALSA, rapid intermittent boluses were as safe as continuous infusion and reached target sooner.',
    why: {
      2: 'Isotonic saline raises Na⁺ slowly and can worsen hyponatraemia when urine is concentrated.',
      3: 'Vaptans are not emergency drugs and produce unpredictable rises.',
      4: 'Treat first; investigations must not delay hypertonic saline.',
    },
    refs: ['spasovski2014', 'verbalis2013', 'salsa2021'],
  },
  {
    id: 'pi-2',
    module: 'pituitary',
    stem: 'A malnourished man with alcohol use disorder and K⁺ 2.8 presents with Na⁺ 106 mmol/L. After 10 h, Na⁺ is 115 and he is passing 400 mL/h of dilute urine (U-osm 90). What now?',
    options: [
      'Continue — the limit is 12 mmol/L per 24 h',
      'Re-lower: stop sodium-containing fluid, give electrolyte-free water (e.g. 10 mL/kg 5% dextrose over 1 h) ± desmopressin 2 µg IV (not more often than every 8 h); check Na⁺ every 1–2 h',
      'Give 3% saline to match urine losses',
      'Start tolvaptan',
      'Replace potassium only',
    ],
    answer: 1,
    explanation:
      'High osmotic-demyelination risk (Na⁺ ≤ 105–110, alcohol, malnutrition, hypokalaemia, liver disease): limit 8 mmol/L in any 24 h (aim 4–6). A water diuresis signals AVP switching off — the rise accelerates. He has already risen 9 mmol/L in 10 h: re-lower. Potassium replacement also raises Na⁺ and counts toward the limit.',
    why: { 0: 'That limit applies to standard-risk patients; he is high risk.', 4: 'Potassium given counts toward the sodium rise.' },
    refs: ['spasovski2014', 'verbalis2013'],
  },
  {
    id: 'pi-3',
    module: 'pituitary',
    stem: 'A 66-year-old with Na⁺ 124 is clinically euvolaemic: serum osmolality 258, urine osmolality 460, urine Na⁺ 58 mmol/L, TSH normal, no diuretics. Before diagnosing SIAD, which test is essential?',
    options: ['Morning cortisol', 'Brain MRI', 'Copeptin', 'Water deprivation test', 'Serum uric acid'],
    answer: 0,
    explanation:
      'Secondary adrenal insufficiency mimics SIAD exactly — euvolaemic, concentrated urine, high urine sodium, and no hyperkalaemia. Exclude glucocorticoid deficiency (and hypothyroidism) before labelling SIAD; giving hydrocortisone corrects the sodium.',
    refs: ['spasovski2014', 'fleseriu2016'],
  },
  {
    id: 'pi-4',
    module: 'pituitary',
    stem: 'SIAD from small-cell lung cancer: plasma Na⁺ 126, urine Na⁺ 110, urine K⁺ 40 mmol/L. Fluid restriction to 1 L/day has failed. Why, and what next?',
    options: [
      'Restrict further to 500 mL/day',
      'Furst ratio (110 + 40)/126 > 1 predicts restriction failure — add oral urea (0.25–0.5 g/kg/day) or a loop diuretic with salt; vaptans are an option in US guidance',
      '0.9% saline 2 L/day',
      'Demeclocycline first',
      'Fludrocortisone',
    ],
    answer: 1,
    explanation:
      'When urinary (Na⁺ + K⁺) exceeds plasma Na⁺, the urine is "saltier" than plasma: every drop of free water is retained, so restriction cannot work. The European guideline favours urea or loop diuretic plus salt and does not recommend vaptans; the US panel accepts tolvaptan with careful monitoring. Treat the cancer.',
    why: { 2: 'With fixed concentrated urine, isotonic saline is excreted in less water than it arrived in — net free-water retention worsens Na⁺.' },
    refs: ['spasovski2014', 'verbalis2013'],
  },
  {
    id: 'pi-5',
    module: 'pituitary',
    stem: 'A 31-year-old drinks 8 L/day; plasma Na⁺ 141 mmol/L, urine osmolality 110. Which test best distinguishes AVP deficiency (central diabetes insipidus) from primary polydipsia?',
    options: [
      'Classic water-deprivation test',
      'Hypertonic-saline-stimulated copeptin (cut-off 4.9 pmol/L once Na⁺ ≥ 150)',
      'Arginine-stimulated copeptin, which is more accurate than hypertonic saline',
      'Baseline copeptin alone',
      'Presence of the posterior pituitary bright spot',
    ],
    answer: 1,
    explanation:
      'Hypertonic saline-stimulated copeptin: 96.5% accuracy vs 76.6% for water deprivation (Fenske 2018). In the head-to-head CARGOx trial it beat arginine stimulation (95.6% vs 74.4%), although arginine is better tolerated and values ≤ 3.0 or > 5.2 pmol/L remain informative. A baseline copeptin > 21.4 pmol/L without prior thirsting identifies AVP resistance (nephrogenic).',
    why: {
      0: 'The indirect test misclassifies about 1 in 4, especially partial forms.',
      2: 'CARGOx showed the opposite.',
      3: 'Baseline copeptin identifies AVP resistance but cannot separate deficiency from polydipsia.',
    },
    refs: ['fenske2018', 'refardt2023', 'timper2015', 'arima2022'],
  },
  {
    id: 'pi-6',
    module: 'pituitary',
    stem: 'Sudden severe headache, vomiting and a third-nerve palsy; BP 92/60 mmHg, Na⁺ 129. MRI: haemorrhagic pituitary macroadenoma. First drug?',
    options: ['Hydrocortisone 100–200 mg IV', 'Bromocriptine', 'Levothyroxine', 'Desmopressin', 'Mannitol'],
    answer: 0,
    explanation:
      'Pituitary apoplexy: ACTH deficiency is present in most patients and is the immediate threat. UK guideline: hydrocortisone 100–200 mg IV, then 2–4 mg/h infusion or 50–100 mg IM 6-hourly. Urgent surgery for severe or deteriorating visual acuity or fields or reduced consciousness; isolated ocular palsy can be managed conservatively.',
    refs: ['rajasekaran2011'],
  },
  {
    id: 'pi-7',
    module: 'pituitary',
    stem: 'Eight weeks into ipilimumab + nivolumab: headache, fatigue, Na⁺ 129, 08:00 cortisol 1.8 µg/dL, ACTH low, TSH low-normal with low FT4. Which is correct?',
    options: [
      'Stop immunotherapy permanently',
      'High-dose methylprednisolone to rescue pituitary function',
      'Start hydrocortisone first, then levothyroxine; immunotherapy can usually continue; ACTH deficiency is usually permanent',
      'Levothyroxine alone',
      'Watchful waiting — hypophysitis always resolves',
    ],
    answer: 2,
    explanation:
      'ESE 2022: no clear benefit from high-dose glucocorticoids for endocrine toxicities except severe thyroid eye disease and hypophysitis threatening vision. Apart from thyroiditis, most ICI endocrinopathies are permanent, and they do not require stopping the ICI. Physiological replacement — cortisol before thyroxine.',
    refs: ['husebye2022'],
  },
  {
    id: 'pi-8',
    module: 'pituitary',
    stem: 'A 3.8-cm sellar mass compresses the chiasm; prolactin is 62 ng/mL. Before deciding on surgery, what next?',
    options: [
      'Diagnose a non-functioning adenoma with stalk effect and operate',
      'Repeat prolactin on a 1:100 dilution',
      'Measure macroprolactin',
      'Start cabergoline and recheck MRI in 6 months',
      'Stop all medications for 2 weeks',
    ],
    answer: 1,
    explanation:
      'Very high prolactin can saturate both antibodies of a two-site immunoassay (hook effect), giving a falsely modest result in a giant prolactinoma. Dilution unmasks it. If it is a prolactinoma, cabergoline is first-line even with visual compromise; stalk compression alone rarely pushes prolactin much above ~100 ng/mL.',
    why: { 2: 'Macroprolactin explains a falsely high result with no clinical correlate, not a falsely low one.' },
    refs: ['petersenn2023'],
  },

  /* ------------------------------------------------------------------ Hypoglycaemia */
  {
    id: 'hy-1',
    module: 'hypoglycemia',
    stem: 'A person on insulin records 49 mg/dL (2.7 mmol/L), treats it alone and recovers. ADA classification?',
    options: ['Level 1', 'Level 2', 'Level 3', 'Not clinically important', 'Level 3, because glucose is < 50'],
    answer: 1,
    explanation:
      'Level 1: < 70 and ≥ 54 mg/dL (3.9–3.0 mmol/L). Level 2: < 54 mg/dL (3.0 mmol/L) — clinically important, prompts treatment review. Level 3: altered mental or physical status needing assistance, at any glucose value.',
    refs: ['ada2026s6'],
  },
  {
    id: 'hy-2',
    module: 'hypoglycemia',
    stem: 'A conscious adult has glucose 58 mg/dL. Best treatment?',
    options: [
      '15–20 g glucose, recheck at 15 min, repeat if still < 70 mg/dL, then a meal or snack',
      'A chocolate bar',
      'Glucagon 1 mg IM',
      '50 mL of 50% dextrose IV',
      'Skip the next insulin dose and rest',
    ],
    answer: 0,
    explanation:
      'Pure glucose is the preferred treatment for a conscious person; once glucose normalises, a meal or snack prevents recurrence. Glucagon is for someone who cannot safely take oral carbohydrate.',
    why: { 1: 'Fat slows glucose absorption and delays recovery.' },
    refs: ['ada2026s6'],
  },
  {
    id: 'hy-3',
    module: 'hypoglycemia',
    stem: 'Which statement about glucagon is correct?',
    options: [
      'Only people using insulin pumps need it',
      'Prescribe it for everyone on insulin or at high risk of level 2–3 hypoglycaemia; ready-to-use forms (nasal, prefilled, dasiglucagon) beat reconstitution kits',
      'It works equally well after prolonged fasting or heavy alcohol intake',
      'Nasal glucagon must be actively inhaled',
      'Family members should not give it',
    ],
    answer: 1,
    explanation:
      'Glucagon releases hepatic glycogen, so it is less effective when glycogen is depleted (prolonged fasting, alcohol, liver failure). Nasal glucagon is absorbed passively and works in an unconscious person. Teach caregivers; the Endocrine Society prefers formulations that need no reconstitution.',
    refs: ['ada2026s6', 'mccall2023'],
  },
  {
    id: 'hy-4',
    module: 'hypoglycemia',
    stem: 'A 41-year-old with type 1 diabetes on injections has had two severe hypoglycaemic events and now feels no symptoms until glucose is ~40 mg/dL. Most effective strategy?',
    options: [
      'Larger bedtime snacks only',
      'CGM with alerts (ideally automated insulin delivery), structured education, and strict avoidance of hypoglycaemia for several weeks with relaxed targets',
      'Switch from insulin analogues to human insulin',
      'Add a β-blocker',
      'Accept it as unavoidable',
    ],
    answer: 1,
    explanation:
      'Impaired awareness is a consequence of recurrent hypoglycaemia (hypoglycaemia-associated autonomic failure) and is partly reversible by weeks of scrupulous avoidance. Endocrine Society 2023: CGM over finger-sticks in type 1 diabetes on multiple daily injections, automated insulin delivery, analogue insulins and structured education.',
    why: { 2: 'Analogues cause less hypoglycaemia than human insulins.', 3: 'β-blockers can blunt the remaining warning symptoms.' },
    refs: ['mccall2023', 'ada2026s6'],
  },
  {
    id: 'hy-5',
    module: 'hypoglycemia',
    stem: 'At 22 h of a supervised fast a woman becomes confused: glucose 41 mg/dL, insulin 9 µU/mL, C-peptide 1.4 ng/mL, proinsulin 22 pmol/L, β-OHB 0.3 mmol/L, glucose rise 38 mg/dL after glucagon; sulfonylurea screen and insulin antibodies negative. Diagnosis?',
    options: ['Exogenous insulin', 'Endogenous hyperinsulinism (insulinoma)', 'IGF-2-mediated hypoglycaemia', 'Adrenal insufficiency', 'Insulin autoimmune syndrome'],
    answer: 1,
    explanation:
      'During hypoglycaemia (< 55 mg/dL): insulin ≥ 3 µU/mL, C-peptide ≥ 0.6 ng/mL, proinsulin ≥ 5 pmol/L, β-OHB ≤ 2.7 mmol/L and a glucagon response ≥ 25 mg/dL = endogenous hyperinsulinism. With negative secretagogue screen and antibodies, localise an insulinoma (CT/MRI, endoscopic ultrasound, GLP-1 receptor imaging).',
    refs: ['cryer2009'],
  },
  {
    id: 'hy-6',
    module: 'hypoglycemia',
    stem: 'A healthcare worker has recurrent hypoglycaemia: glucose 36 mg/dL, insulin 120 µU/mL, C-peptide < 0.1 ng/mL, proinsulin < 2 pmol/L. Interpretation?',
    options: ['Insulinoma', 'Exogenous insulin', 'Sulfonylurea ingestion', 'Insulin autoimmune syndrome', 'Non-islet-cell tumour hypoglycaemia'],
    answer: 1,
    explanation:
      'Injected insulin has no C-peptide, and it suppresses the β-cell — so insulin is high while C-peptide and proinsulin are low. Note that some analogues are missed by certain insulin assays; a low C-peptide with hypoglycaemia still points to exogenous insulin.',
    why: { 0: 'An insulinoma secretes C-peptide with insulin.', 2: 'Sulfonylureas stimulate endogenous secretion: C-peptide is high.' },
    refs: ['cryer2009'],
  },
  {
    id: 'hy-7',
    module: 'hypoglycemia',
    stem: 'Which inpatient insulin strategy is recommended for a patient with type 2 diabetes who is eating?',
    options: [
      'Sliding-scale insulin alone',
      'Basal + prandial + correction insulin, target glucose 140–180 mg/dL for most',
      'Stop all insulin, including basal, in type 1 diabetes when nil by mouth',
      'Intensive ICU target 80–110 mg/dL',
      'No glucose monitoring if HbA1c is < 7%',
    ],
    answer: 1,
    explanation:
      'ADA 2026: use a basal (± prandial) plus correction regimen; sole use of sliding-scale insulin is strongly discouraged. Target 140–180 mg/dL for most hospitalised patients. People with type 1 diabetes always need basal insulin, even when fasting.',
    why: { 2: 'Without basal insulin, type 1 diabetes progresses to DKA within hours.', 3: 'Tight ICU targets increased hypoglycaemia and mortality (NICE-SUGAR).' },
    refs: ['ada2026s16'],
  },

  /* ------------------------------------------------------------------ Labs */
  {
    id: 'la-1',
    module: 'labs',
    stem: 'A patient in DKA has been vomiting for 3 days: Na⁺ 136, Cl⁻ 88, HCO₃⁻ 16 mmol/L. What does the delta ratio show?',
    options: ['Pure high-anion-gap acidosis', 'High-AG plus normal-AG acidosis', 'High-AG acidosis plus metabolic alkalosis', 'Respiratory alkalosis only', 'Laboratory error'],
    answer: 2,
    explanation:
      'AG = 136 − (88 + 16) = 32. Delta ratio = (32 − 12)/(24 − 16) = 2.5. A ratio > 2 means bicarbonate has fallen less than the gap has risen: a coexisting metabolic alkalosis (vomiting) — or pre-existing high bicarbonate.',
    refs: ['mehta2008'],
  },
  {
    id: 'la-2',
    module: 'labs',
    stem: 'In severe DKA, HCO₃⁻ is 10 mmol/L and PaCO₂ is 34 mmHg. What does this mean?',
    options: ['Appropriate compensation', 'Coexisting respiratory acidosis — the patient is tiring', 'Coexisting respiratory alkalosis', 'Chronic respiratory acidosis', 'Cannot be assessed without lactate'],
    answer: 1,
    explanation:
      'Winter’s formula: expected PaCO₂ = 1.5 × 10 + 8 ± 2 = 21–25 mmHg. A PaCO₂ of 34 is too high — ventilation is failing (exhaustion, sedation, neuromuscular weakness from hypokalaemia/hypophosphataemia). Escalate to critical care.',
    refs: ['winters1967'],
  },
  {
    id: 'la-3',
    module: 'labs',
    stem: 'A septic patient: Na⁺ 138, Cl⁻ 110, HCO₃⁻ 18 mmol/L (AG 10), albumin 2.0 g/dL. Interpretation?',
    options: [
      'Normal-anion-gap acidosis only',
      'Hidden high-anion-gap acidosis: albumin-corrected AG ≈ 15',
      'No acidosis',
      'Pure respiratory alkalosis',
      'AG must be corrected downwards for low albumin',
    ],
    answer: 1,
    explanation:
      'Albumin is the main unmeasured anion: each 1 g/dL fall lowers the gap by ~2.5 mmol/L. Corrected AG = 10 + 2.5 × (4 − 2) = 15 — an occult high-AG acidosis (e.g. lactate). Measure lactate.',
    refs: ['mehta2008'],
  },
  {
    id: 'la-4',
    module: 'labs',
    stem: 'A confused man: Na⁺ 140, glucose 90 mg/dL, BUN 14 mg/dL, ethanol 0, measured osmolality 330 mOsm/kg, HCO₃⁻ 12 with anion gap 26. Most likely?',
    options: ['Diabetic ketoacidosis', 'Ethylene glycol or methanol poisoning', 'Lactic acidosis from sepsis', 'Isopropanol ingestion', 'Pseudohyponatraemia'],
    answer: 1,
    explanation:
      'Calculated osmolality = 2 × 140 + 90/18 + 14/2.8 = 290; gap = 40 mOsm/kg with a high-AG acidosis = toxic alcohol until proven otherwise. Give fomepizole and call toxicology/renal for dialysis. Early on the osmolar gap is high; as the alcohol is metabolised the gap falls and the anion gap rises.',
    why: { 3: 'Isopropanol raises the osmolar gap and ketones (acetone) without acidosis.' },
    refs: ['mehta2008'],
  },
  {
    id: 'la-5',
    module: 'labs',
    stem: 'Na⁺ 127 mmol/L (indirect ISE), measured serum osmolality 289 mOsm/kg, triglycerides 3,800 mg/dL. Best interpretation?',
    options: [
      'Hypotonic hyponatraemia — start fluid restriction',
      'Pseudohyponatraemia — confirm with a direct ISE (blood-gas analyser); no sodium treatment needed',
      'Hyperglycaemic hyponatraemia',
      'SIAD',
      'Reset osmostat',
    ],
    answer: 1,
    explanation:
      'Indirect ion-selective electrodes dilute the sample and assume normal plasma water; severe hypertriglyceridaemia or paraproteinaemia shrinks the water fraction, so Na⁺ reads falsely low while measured osmolality is normal. Direct ISE (blood gas) gives the true value.',
    refs: ['spasovski2014'],
  },
  {
    id: 'la-6',
    module: 'labs',
    stem: 'In HHS, glucose is 1,200 mg/dL and measured Na⁺ is 128 mmol/L. As insulin and fluids lower glucose to 200 mg/dL, what happens to measured sodium if nothing else changes?',
    options: ['It falls further', 'It rises — roughly to 144–152 mmol/L (1.6–2.4 mmol/L per 100 mg/dL)', 'It stays the same', 'It rises by exactly 1 mmol/L per 100 mg/dL', 'Sodium is unrelated to glucose'],
    answer: 1,
    explanation:
      'Glucose holds water in the extracellular space; as it falls, water returns to cells and Na⁺ rises. A 1,000 mg/dL fall predicts Na⁺ 128 + 1.6 × 10 ≈ 144 (Katz) to 128 + 2.4 × 10 ≈ 152 (Hillier) — a large free-water deficit was hidden. A falling corrected sodium during treatment signals too much free water.',
    refs: ['hillier1999', 'dka2024'],
  },
  {
    id: 'la-7',
    module: 'labs',
    stem: 'A report gives cortisol 18 µg/dL. What is that in nmol/L?',
    options: ['50', '276', '497', '652', '18'],
    answer: 2,
    explanation: 'Cortisol nmol/L = µg/dL × 27.59 → 18 × 27.59 ≈ 497 nmol/L. Glucose mmol/L = mg/dL ÷ 18; calcium mmol/L = mg/dL ÷ 4.',
    refs: ['javorsky2021'],
  },
  {
    id: 'la-8',
    module: 'labs',
    stem: 'A well, clinically euthyroid farmer has TSH 38 mU/L with a normal FT4 on two samples. On another laboratory platform TSH is 2.1 mU/L; on serial dilution the original result does not fall in proportion, and after a heterophile-blocking tube it is 2.4 mU/L. Most likely explanation?',
    options: [
      'Subclinical hypothyroidism: start levothyroxine',
      'Heterophile antibodies bridging the two antibodies of the sandwich assay',
      'Biotin interference from a supplement',
      'Hook effect from a very high TSH',
      'Macro-TSH: TSH bound to an autoantibody',
    ],
    answer: 1,
    explanation:
      'Heterophile (human anti-animal) antibodies can link the capture and detection antibodies of a sandwich immunoassay with no TSH present, giving a falsely high result. The checks are method comparison, serial dilution, blocking reagents and polyethylene glycol precipitation. In reported cases, at least half of thyroid-assay interferences led to misdiagnosis or inappropriate treatment.',
    why: {
      0: 'Every check points to an artefact; treating it would give levothyroxine to a euthyroid man.',
      2: 'Biotin makes sandwich assays such as TSH falsely low, not high.',
      3: 'The hook effect makes results falsely low at very high concentrations.',
      4: 'Macro-TSH also gives a high TSH with a normal FT4, but blocking reagents do not remove it; polyethylene glycol precipitation does.',
    },
    refs: ['favresse2018'],
  },
  {
    id: 'pi-9',
    module: 'pituitary',
    stem: 'An 86-year-old nursing-home resident weighing 50 kg is drowsy after a week of poor intake: Na⁺ 163 mmol/L, no seizures. Which statement about the rate of correction is best supported by current evidence?',
    options: [
      'Lower Na⁺ by no more than 10 mmol/L per day; faster correction risks cerebral oedema in adults',
      'Correct steadily, faster than 0.5 mmol/L/h if needed: adult data show no cerebral oedema and lower mortality',
      'Start with 0.9% saline, which lowers sodium safely without hypotonic fluid',
      'Give desmopressin to stop renal water loss before replacing water',
      'Bring Na⁺ to 140 mmol/L within 6 hours with hypotonic boluses',
    ],
    answer: 1,
    explanation:
      'The traditional limit of 0.5 mmol/L/h came from children. In adults, cohort studies found no cerebral oedema attributable to faster correction, and a 2025 meta-analysis found lower mortality with faster correction in severe hypernatraemia, without major neurological complications below 1 mmol/L/h. Free-water deficit ≈ 0.45 × 50 × (163/140 − 1) ≈ 3.7 L, plus ongoing losses; recheck Na⁺ every 4–6 h.',
    why: {
      0: 'That rule was extrapolated from children and from hyponatraemia; adult data do not support it.',
      2: '0.9% saline contains 154 mmol/L of sodium, so it barely lowers a sodium of 163. Use it only to treat shock, then switch to hypotonic fluid.',
      3: 'Desmopressin is for AVP deficiency with ongoing dilute polyuria; this is a water-intake deficit.',
      4: 'That is about 4 mmol/L/h, far beyond the rates (under 1 mmol/L/h) studied without complications.',
    },
    refs: ['kitisin2025', 'feigin2023', 'chauhan2019'],
  },
];
