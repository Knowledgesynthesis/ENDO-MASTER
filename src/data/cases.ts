import { CaseStudy } from '../types'

export const cases: CaseStudy[] = [
  {
    id: 'case-1',
    title: 'Case 1: Altered Mental Status with Hyperglycemia',
    presentation: `A 68-year-old woman is brought to the ED by her daughter. Over the past week, she has been increasingly confused and lethargic. She has type 2 diabetes managed with metformin.

Vitals: BP 90/60, HR 110, RR 28, Temp 37.2°C, O2 sat 98% on RA

Physical Exam: Lethargic but arousable. Mucous membranes dry. Kussmaul respirations noted. Fruity odor on breath. No focal neurologic deficits.`,
    labs: {
      'Glucose': '520 mg/dL',
      'Na': '132 mEq/L',
      'K': '5.2 mEq/L',
      'Cl': '95 mEq/L',
      'HCO3': '10 mEq/L',
      'BUN': '28 mg/dL',
      'Cr': '1.4 mg/dL',
      'pH': '7.15',
      'Anion gap': '27',
      'Serum ketones': 'Positive',
      'Urine ketones': 'Positive'
    },
    questions: [
      {
        question: 'What is the most likely diagnosis?',
        options: [
          'Diabetic ketoacidosis (DKA)',
          'Hyperosmolar hyperglycemic state (HHS)',
          'Sepsis with hyperglycemia',
          'Lactic acidosis'
        ],
        correctAnswer: 0,
        explanation: 'This is DKA. Key features: hyperglycemia (520), anion gap metabolic acidosis (AG 27, pH 7.15, HCO3 10), and positive ketones. The Kussmaul respirations and fruity breath odor are classic. Although glucose is elevated, it is not high enough for HHS (typically >600), and the presence of ketones and severe acidosis point to DKA.'
      },
      {
        question: 'What is the FIRST laboratory value you must check before starting insulin?',
        options: [
          'Blood glucose',
          'Serum potassium',
          'Serum phosphate',
          'Arterial pH'
        ],
        correctAnswer: 1,
        explanation: 'Potassium must be checked before starting insulin. Insulin drives K+ into cells, which can cause life-threatening hypokalemia and cardiac arrhythmias. In this case, K+ is 5.2, which is safe to start insulin with K+ supplementation. If K+ were <3.3, you would need to replace potassium BEFORE starting insulin.'
      },
      {
        question: 'The patient is started on IV insulin and fluids. When should you add dextrose to the IV fluids?',
        options: [
          'Immediately',
          'When glucose drops below 250 mg/dL',
          'When the anion gap closes',
          'When the patient can eat'
        ],
        correctAnswer: 1,
        explanation: 'Add dextrose when glucose drops to 200-250 mg/dL. This allows continued insulin administration to clear ketones while preventing hypoglycemia. Remember: DKA resolution requires closure of anion gap and normalization of pH/bicarb, NOT just normalization of glucose. Stopping insulin when glucose normalizes can lead to rebound DKA.'
      }
    ]
  },
  {
    id: 'case-2',
    title: 'Case 2: Fever, Confusion, and Tachycardia',
    presentation: `A 45-year-old woman with known Graves disease (on methimazole, but recently stopped taking it) presents to the ED with fever, confusion, and palpitations for 1 day. She had a URI one week ago.

Vitals: BP 150/85, HR 155 (irregular), RR 24, Temp 39.8°C, O2 sat 97% on RA

Physical Exam: Agitated and confused. Warm, moist skin. Diffuse goiter. Exophthalmos noted. Tremor present. Tachycardic with irregular rhythm.`,
    labs: {
      'TSH': '<0.01 mIU/L',
      'Free T4': '6.5 ng/dL (elevated)',
      'Free T3': '18 pg/mL (elevated)',
      'WBC': '14,000',
      'Na': '148 mEq/L',
      'K': '3.2 mEq/L',
      'Glucose': '165 mg/dL'
    },
    questions: [
      {
        question: 'What is the most likely diagnosis?',
        options: [
          'Uncomplicated hyperthyroidism',
          'Thyroid storm',
          'Sepsis',
          'Pheochromocytoma crisis'
        ],
        correctAnswer: 1,
        explanation: 'This is thyroid storm. Clinical features: fever >38.5°C, tachycardia >140 with atrial fibrillation, CNS dysfunction (agitation/confusion), precipitating factor (infection + medication non-compliance), known Graves disease. Thyroid storm is a clinical diagnosis - labs show severe hyperthyroidism but cannot distinguish storm from uncomplicated thyrotoxicosis.'
      },
      {
        question: 'What is the FIRST medication that should be administered?',
        options: [
          'Methimazole (antithyroid drug)',
          'Propranolol (beta-blocker)',
          'Lugol\'s iodine solution',
          'Hydrocortisone (steroid)'
        ],
        correctAnswer: 1,
        explanation: 'Beta-blocker (propranolol) should be given FIRST for immediate symptom control and to block peripheral conversion of T4 to T3. The treatment sequence is: (1) Beta-blocker, (2) Thionamide (methimazole/PTU), (3) Iodine (at least 1 hour AFTER thionamide), (4) Steroids. This order is critical to prevent complications.'
      },
      {
        question: 'Why must iodine be given AFTER the antithyroid drug?',
        options: [
          'To prevent allergic reactions',
          'To avoid providing substrate for new hormone synthesis',
          'To reduce the risk of hypothyroidism',
          'Iodine works better on an empty stomach'
        ],
        correctAnswer: 1,
        explanation: 'Iodine must be given at least 1 hour AFTER the thionamide. If given first, iodine provides substrate for the thyroid to make even MORE thyroid hormone (Wolff-Chaikoff effect is overwhelmed in hyperthyroidism). The thionamide blocks new hormone synthesis first, then iodine blocks hormone release from the gland.'
      }
    ]
  },
  {
    id: 'case-3',
    title: 'Case 3: Hypotension and Hyponatremia',
    presentation: `A 55-year-old man presents with 2 weeks of fatigue, weakness, nausea, and weight loss. He has a history of HIV.

Vitals: BP 85/50 (80/45 sitting → standing), HR 105, RR 16, Temp 36.8°C

Physical Exam: Appears ill. Hyperpigmentation noted on palmar creases, buccal mucosa, and old scars. Orthostatic hypotension present.`,
    labs: {
      'Na': '128 mEq/L',
      'K': '5.8 mEq/L',
      'Glucose': '65 mg/dL',
      'BUN': '35 mg/dL',
      'Cr': '1.2 mg/dL',
      '8 AM Cortisol': '3 mcg/dL (low)',
      'ACTH': '450 pg/mL (markedly elevated)'
    },
    questions: [
      {
        question: 'What is the most likely diagnosis?',
        options: [
          'Secondary adrenal insufficiency',
          'Primary adrenal insufficiency (Addison disease)',
          'SIADH',
          'Septic shock'
        ],
        correctAnswer: 1,
        explanation: 'Primary adrenal insufficiency (Addison disease). Key features: hypotension, hyponatremia + hyperkalemia (aldosterone deficiency), hypoglycemia, low cortisol with HIGH ACTH (loss of negative feedback), and hyperpigmentation (high ACTH stimulates melanocytes). HIV patients are at risk for adrenal infection (CMV, MAC, TB) causing adrenal destruction.'
      },
      {
        question: 'If this patient develops hypotension unresponsive to fluids, what should you do?',
        options: [
          'Order a cosyntropin stimulation test first',
          'Give hydrocortisone immediately without waiting for test results',
          'Start vasopressors first',
          'Wait for ACTH results before treatment'
        ],
        correctAnswer: 1,
        explanation: 'In suspected adrenal crisis, give hydrocortisone IMMEDIATELY - do not delay for testing. Adrenal crisis is life-threatening with near 100% mortality if untreated. You can draw cortisol and ACTH before giving steroids if time allows, but never delay treatment. The hypotension in adrenal crisis may not respond to fluids or pressors without steroids.'
      },
      {
        question: 'What distinguishes primary from secondary adrenal insufficiency?',
        options: [
          'Cortisol levels',
          'Severity of symptoms',
          'ACTH levels and presence of hyperkalemia/hyperpigmentation',
          'Response to cosyntropin test'
        ],
        correctAnswer: 2,
        explanation: 'Primary AI: High ACTH (no negative feedback), hyperkalemia (aldosterone deficiency), hyperpigmentation (high ACTH). Secondary AI: Low/normal ACTH, normal K+ (aldosterone production preserved), no hyperpigmentation. Both have low cortisol and similar symptoms, but the ACTH level and presence of mineralocorticoid deficiency distinguish them.'
      }
    ]
  }
]
