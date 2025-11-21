import { Assessment } from '../types'

export const assessments: Assessment[] = [
  {
    id: 'q1',
    question: 'A 55-year-old woman with type 1 diabetes presents with nausea, vomiting, and abdominal pain. Labs show glucose 480 mg/dL, pH 7.22, HCO3 12 mEq/L, anion gap 24, positive serum ketones. Her potassium is 2.9 mEq/L. What is the FIRST step in management?',
    options: [
      'Start IV insulin infusion immediately',
      'Give potassium replacement, then start insulin',
      'Give sodium bicarbonate for acidosis',
      'Start aggressive IV fluid resuscitation only'
    ],
    correctAnswer: 1,
    explanation: 'Potassium must be >3.3 mEq/L before starting insulin. Insulin drives K+ into cells and can cause life-threatening hypokalemia if K+ is already low. Replace potassium first, recheck levels, then start insulin once K+ >3.3.',
    category: 'DKA'
  },
  {
    id: 'q2',
    question: 'A 72-year-old man presents with altered mental status, hypothermia (33°C), and bradycardia. He has a thyroidectomy scar. What is the most important INITIAL treatment?',
    options: [
      'IV levothyroxine alone',
      'Stress-dose hydrocortisone, then thyroid hormone',
      'Passive rewarming only',
      'Urgent endocrinology consult before treatment'
    ],
    correctAnswer: 1,
    explanation: 'In myxedema coma, give stress-dose steroids BEFORE or with thyroid hormone. Giving thyroid hormone alone in a patient with coexistent adrenal insufficiency can precipitate adrenal crisis. Always cover with steroids first.',
    category: 'Thyroid Emergencies'
  },
  {
    id: 'q3',
    question: 'A 28-year-old woman with Graves disease presents with fever (39.5°C), HR 155, confusion, and agitation. After starting a beta-blocker and methimazole, what is the next step?',
    options: [
      'Give iodine solution immediately',
      'Wait 1 hour, then give iodine solution',
      'Start dialysis for thyroid storm',
      'Administer propylthiouracil instead'
    ],
    correctAnswer: 1,
    explanation: 'Iodine must be given at least 1 hour AFTER starting antithyroid medication. If given first, iodine provides substrate for the thyroid to synthesize more hormone. The sequence is: beta-blocker → thionamide → wait 1 hour → iodine → steroids.',
    category: 'Thyroid Emergencies'
  },
  {
    id: 'q4',
    question: 'A 62-year-old man with HIV presents with hypotension, hyponatremia (Na 126), hyperkalemia (K 5.9), and hyperpigmentation. 8 AM cortisol is 4 mcg/dL, ACTH is 380 pg/mL. What is the diagnosis?',
    options: [
      'Secondary adrenal insufficiency',
      'Primary adrenal insufficiency (Addison disease)',
      'SIADH',
      'Conn syndrome'
    ],
    correctAnswer: 1,
    explanation: 'Primary adrenal insufficiency (Addison disease). Key features: low cortisol + HIGH ACTH (loss of negative feedback), hyponatremia + hyperkalemia (aldosterone deficiency), and hyperpigmentation (high ACTH). HIV patients are at risk for adrenal infections.',
    category: 'Adrenal'
  },
  {
    id: 'q5',
    question: 'A 58-year-old woman has calcium 11.8 mg/dL and PTH 95 pg/mL (normal 15-65). What is the most likely diagnosis?',
    options: [
      'Primary hyperparathyroidism',
      'Malignancy (PTHrP-mediated)',
      'Vitamin D toxicity',
      'Familial hypocalciuric hypercalcemia'
    ],
    correctAnswer: 0,
    explanation: 'Primary hyperparathyroidism. High calcium + High PTH indicates PTH-mediated hypercalcemia. In malignancy or vitamin D toxicity, PTH would be suppressed (low). FHH is possible but less common; urine calcium helps distinguish (low in FHH, high in primary hyperparathyroidism).',
    category: 'Calcium'
  },
  {
    id: 'q6',
    question: 'A patient with suspected Cushing syndrome has an 8 AM cortisol of 25 mcg/dL after 1 mg dexamethasone at 11 PM (normal should suppress to <1.8). ACTH is 5 pg/mL. What is the next step?',
    options: [
      'Pituitary MRI',
      'High-dose dexamethasone suppression test',
      'Adrenal CT or MRI',
      'Inferior petrosal sinus sampling'
    ],
    correctAnswer: 2,
    explanation: 'Low ACTH (<5) indicates ACTH-independent (adrenal) Cushing syndrome. Next step is adrenal imaging (CT or MRI) to look for adenoma, carcinoma, or hyperplasia. Pituitary imaging and high-dose dex test are for ACTH-dependent Cushing (when ACTH is high).',
    category: 'Cushing'
  },
  {
    id: 'q7',
    question: 'A 35-year-old woman with Hashimoto thyroiditis is on levothyroxine 100 mcg daily. She just found out she is 8 weeks pregnant. What should you do?',
    options: [
      'Continue same dose',
      'Decrease dose by 25%',
      'Increase dose by 30-50%',
      'Stop levothyroxine during pregnancy'
    ],
    correctAnswer: 2,
    explanation: 'Increase levothyroxine dose by 30-50% in pregnancy. Thyroid hormone requirements increase during pregnancy for fetal brain development. Check TSH every 4 weeks in first half of pregnancy. Goal TSH 1.0-2.0 in pregnancy.',
    category: 'Chronic Thyroid'
  },
  {
    id: 'q8',
    question: 'A patient with Graves disease is being considered for radioactive iodine (I-131) therapy. She has moderate Graves ophthalmopathy. What should you do?',
    options: [
      'Proceed with radioiodine without modification',
      'Give prophylactic steroids with radioiodine',
      'Choose surgery instead',
      'Radioiodine is contraindicated'
    ],
    correctAnswer: 1,
    explanation: 'Radioactive iodine can worsen Graves ophthalmopathy. Give prophylactic corticosteroids to prevent worsening eye disease. If ophthalmopathy is severe/active, consider surgery or prolonged antithyroid drug therapy instead.',
    category: 'Chronic Thyroid'
  },
  {
    id: 'q9',
    question: 'A 19-year-old presents with perioral tingling and carpopedal spasm after thyroidectomy yesterday. Calcium is 7.2 mg/dL. What else should you check?',
    options: [
      'Vitamin D level only',
      'PTH level only',
      'Magnesium level',
      'Phosphate level only'
    ],
    correctAnswer: 2,
    explanation: 'Check magnesium! Hypomagnesemia impairs PTH secretion and causes hypocalcemia that won\'t correct until Mg is repleted. Also check PTH (likely low from surgical hypoparathyroidism), but Mg is critical because hypocalcemia won\'t respond to calcium if Mg is low.',
    category: 'Calcium'
  },
  {
    id: 'q10',
    question: 'Which lab pattern indicates ACTH-dependent Cushing syndrome?',
    options: [
      'High cortisol, low ACTH',
      'High cortisol, high ACTH',
      'Low cortisol, high ACTH',
      'Low cortisol, low ACTH'
    ],
    correctAnswer: 1,
    explanation: 'ACTH-dependent Cushing: High cortisol + High ACTH. This indicates pituitary (Cushing disease) or ectopic ACTH source. ACTH-independent (adrenal source): High cortisol + Low ACTH (negative feedback suppresses pituitary ACTH).',
    category: 'Cushing'
  },
  {
    id: 'q11',
    question: 'In DKA, when should you add dextrose to IV fluids?',
    options: [
      'Immediately upon diagnosis',
      'When glucose falls to 200-250 mg/dL',
      'When the anion gap closes',
      'When pH normalizes'
    ],
    correctAnswer: 1,
    explanation: 'Add dextrose when glucose drops to 200-250 mg/dL. This allows continued insulin (needed to clear ketones) while preventing hypoglycemia. DKA is resolved when anion gap closes AND pH/bicarb normalize, not just when glucose normalizes.',
    category: 'DKA'
  },
  {
    id: 'q12',
    question: 'What distinguishes HHS from DKA?',
    options: [
      'HHS has higher glucose, less acidosis, minimal ketones',
      'HHS has lower glucose than DKA',
      'HHS always has altered mental status',
      'HHS has more ketones than DKA'
    ],
    correctAnswer: 0,
    explanation: 'HHS: Glucose typically >600 mg/dL, minimal acidosis (pH >7.3), absent or minimal ketones, high osmolality (>320). DKA: Glucose 250-600, severe acidosis (pH <7.3), positive ketones, anion gap. HHS has higher mortality (15% vs 1-5%).',
    category: 'DKA'
  },
  {
    id: 'q13',
    question: 'A patient on chronic prednisone 30 mg daily for 6 months is admitted for pneumonia. What should you do regarding steroids?',
    options: [
      'Continue same dose',
      'Stop steroids during illness',
      'Give stress-dose steroids (hydrocortisone)',
      'Taper steroids immediately'
    ],
    correctAnswer: 2,
    explanation: 'Give stress-dose steroids during acute illness. Chronic steroid use suppresses the HPA axis, causing secondary adrenal insufficiency. During physiologic stress (infection, surgery), these patients need higher steroid doses to avoid adrenal crisis.',
    category: 'Adrenal'
  },
  {
    id: 'q14',
    question: 'Which finding is specific to PRIMARY (not secondary) adrenal insufficiency?',
    options: [
      'Fatigue and weight loss',
      'Hyperpigmentation and hyperkalemia',
      'Low cortisol',
      'Hypotension'
    ],
    correctAnswer: 1,
    explanation: 'Hyperpigmentation and hyperkalemia are specific to PRIMARY adrenal insufficiency. High ACTH (stimulates melanocytes) causes hyperpigmentation. Aldosterone deficiency causes hyperkalemia. Secondary AI has low ACTH (no hyperpigmentation) and normal aldosterone (no hyperkalemia).',
    category: 'Adrenal'
  },
  {
    id: 'q15',
    question: 'What is the most common cause of hyperthyroidism?',
    options: [
      'Toxic multinodular goiter',
      'Graves disease',
      'Subacute thyroiditis',
      'Toxic adenoma'
    ],
    correctAnswer: 1,
    explanation: 'Graves disease is the most common cause of hyperthyroidism (60-80%). It is autoimmune with TSI antibodies, diffuse goiter, and may have ophthalmopathy (exophthalmos) which is pathognomonic for Graves.',
    category: 'Chronic Thyroid'
  }
]
