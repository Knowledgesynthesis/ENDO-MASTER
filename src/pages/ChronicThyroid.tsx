import { useState } from 'react'

const ChronicThyroid = () => {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Chronic Thyroid Disorders</h1>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'hyperthyroid', label: 'Hyperthyroidism' },
          { id: 'hypothyroid', label: 'Hypothyroidism' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 font-medium rounded-t-lg ${
              activeTab === tab.id ? 'bg-primary-600 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Thyroid Function Tests Interpretation</h2>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
              <h3 className="font-semibold mb-3">TSH-Based Approach</h3>
              <p className="text-sm mb-2">TSH is the best initial screening test for thyroid function</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-700 rounded-lg p-4">
                <h3 className="font-semibold mb-2">↓ TSH (Hyperthyroidism)</h3>
                <ul className="text-sm space-y-1">
                  <li>• Check free T4 and T3</li>
                  <li>• If T4/T3 elevated → Overt hyperthyroidism</li>
                  <li>• If T4/T3 normal → Subclinical hyperthyroidism</li>
                  <li>• Next: TSI, RAIU scan to determine cause</li>
                </ul>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-300 dark:border-blue-700 rounded-lg p-4">
                <h3 className="font-semibold mb-2">↑ TSH (Hypothyroidism)</h3>
                <ul className="text-sm space-y-1">
                  <li>• Check free T4</li>
                  <li>• If T4 low → Overt hypothyroidism</li>
                  <li>• If T4 normal → Subclinical hypothyroidism</li>
                  <li>• Consider TPO antibodies (Hashimoto)</li>
                </ul>
              </div>
            </div>

            <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-4">
              <p className="text-sm">
                <strong>Important:</strong> TSH has inverse log-linear relationship with T4.
                Small changes in T4 cause large changes in TSH. TSH is very sensitive for detecting
                thyroid dysfunction.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'hyperthyroid' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Hyperthyroidism</h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Common Causes</h3>

                <div className="space-y-3">
                  <div className="border-l-4 border-purple-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Graves Disease (Most Common)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Autoimmune: TSI (thyroid-stimulating immunoglobulin) mimics TSH</li>
                      <li>• Diffuse thyroid enlargement (goiter)</li>
                      <li>• Ophthalmopathy (exophthalmos, proptosis) - pathognomonic</li>
                      <li>• Pretibial myxedema (rare)</li>
                      <li>• High RAIU (increased uptake) - diffuse pattern</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-orange-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Toxic Multinodular Goiter</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Multiple autonomously functioning nodules</li>
                      <li>• Usually in older patients</li>
                      <li>• No ophthalmopathy</li>
                      <li>• High RAIU - patchy/heterogeneous uptake</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-green-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Toxic Adenoma (Single Hot Nodule)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Single autonomously functioning nodule</li>
                      <li>• High RAIU in nodule, suppressed in rest of gland</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-blue-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Thyroiditis (Transient)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Subacute (de Quervain): Painful thyroid, post-viral, ↑ ESR</li>
                      <li>• Painless/postpartum: Autoimmune, no pain</li>
                      <li>• Low RAIU (thyroid inflamed, not making new hormone)</li>
                      <li>• Hyperthyroid phase → hypothyroid phase → recovery</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Clinical Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Metabolic</p>
                    <ul className="text-sm space-y-1">
                      <li>• Weight loss</li>
                      <li>• Heat intolerance</li>
                      <li>• Increased appetite</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Cardiovascular</p>
                    <ul className="text-sm space-y-1">
                      <li>• Palpitations</li>
                      <li>• Tachycardia</li>
                      <li>• Atrial fibrillation</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Neurologic</p>
                    <ul className="text-sm space-y-1">
                      <li>• Tremor</li>
                      <li>• Anxiety</li>
                      <li>• Insomnia</li>
                      <li>• Hyperreflexia</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">GI</p>
                    <ul className="text-sm space-y-1">
                      <li>• Diarrhea</li>
                      <li>• Increased motility</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Musculoskeletal</p>
                    <ul className="text-sm space-y-1">
                      <li>• Proximal weakness</li>
                      <li>• Osteoporosis</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Other</p>
                    <ul className="text-sm space-y-1">
                      <li>• Warm, moist skin</li>
                      <li>• Hair thinning</li>
                      <li>• Menstrual irregularities</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Treatment Options</h3>

                <div className="space-y-3">
                  <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Antithyroid Drugs (Thionamides)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• <strong>Methimazole:</strong> First-line (once daily, fewer side effects)</li>
                      <li>• <strong>PTU:</strong> Pregnancy (1st trimester), thyroid storm</li>
                      <li>• Blocks thyroid hormone synthesis</li>
                      <li>• Side effects: Rash, agranulocytosis (rare but serious), hepatotoxicity</li>
                    </ul>
                  </div>

                  <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Radioactive Iodine (I-131)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Definitive treatment for Graves, toxic nodules</li>
                      <li>• Contraindicated in pregnancy/breastfeeding</li>
                      <li>• Usually causes hypothyroidism (need lifelong levothyroxine)</li>
                      <li>• May worsen Graves ophthalmopathy (give steroids if present)</li>
                    </ul>
                  </div>

                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Thyroidectomy</h4>
                    <ul className="text-sm space-y-1">
                      <li>• For large goiters, pregnancy (2nd trimester), or patient preference</li>
                      <li>• Risks: Hypoparathyroidism, recurrent laryngeal nerve injury</li>
                      <li>• Requires lifelong levothyroxine</li>
                    </ul>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Beta-Blockers (Symptomatic)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Propranolol (also blocks T4→T3 conversion)</li>
                      <li>• Controls tachycardia, tremor, anxiety</li>
                      <li>• Bridge therapy while awaiting definitive treatment</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'hypothyroid' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Hypothyroidism</h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Common Causes</h3>

                <div className="space-y-3">
                  <div className="border-l-4 border-blue-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Hashimoto Thyroiditis (Most Common in US)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Autoimmune destruction of thyroid</li>
                      <li>• Anti-TPO antibodies (90%), anti-thyroglobulin antibodies</li>
                      <li>• May have goiter initially, then atrophy</li>
                      <li>• Associated with other autoimmune diseases</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-purple-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Iodine Deficiency (Most Common Worldwide)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Endemic goiter in iodine-deficient regions</li>
                      <li>• Rare in developed countries with iodized salt</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-green-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Iatrogenic</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Post-radioiodine therapy</li>
                      <li>• Post-thyroidectomy</li>
                      <li>• Medications: Amiodarone, lithium, interferon</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-orange-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Central (Secondary/Tertiary)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Pituitary/hypothalamic dysfunction</li>
                      <li>• Low TSH + Low T4 (vs primary: High TSH + Low T4)</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Clinical Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Metabolic</p>
                    <ul className="text-sm space-y-1">
                      <li>• Weight gain</li>
                      <li>• Cold intolerance</li>
                      <li>• Decreased appetite</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Cardiovascular</p>
                    <ul className="text-sm space-y-1">
                      <li>• Bradycardia</li>
                      <li>• Diastolic hypertension</li>
                      <li>• Pericardial effusion</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Neurologic</p>
                    <ul className="text-sm space-y-1">
                      <li>• Fatigue, lethargy</li>
                      <li>• Depression</li>
                      <li>• Memory impairment</li>
                      <li>• Delayed reflexes</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">GI</p>
                    <ul className="text-sm space-y-1">
                      <li>• Constipation</li>
                      <li>• Decreased motility</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Skin/Hair</p>
                    <ul className="text-sm space-y-1">
                      <li>• Dry, coarse skin</li>
                      <li>• Hair loss</li>
                      <li>• Non-pitting edema (myxedema)</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Reproductive</p>
                    <ul className="text-sm space-y-1">
                      <li>• Menorrhagia</li>
                      <li>• Infertility</li>
                      <li>• Galactorrhea (↑ TRH → ↑ prolactin)</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Levothyroxine Treatment</h3>

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
                  <h4 className="font-semibold mb-2">General Principles</h4>
                  <ul className="text-sm space-y-1">
                    <li>• Levothyroxine (T4) is treatment of choice</li>
                    <li>• Take on empty stomach, 30-60 min before breakfast</li>
                    <li>• Goal: Normalize TSH (0.5-2.5 in most; 1.0-2.0 in pregnancy)</li>
                    <li>• Recheck TSH 6-8 weeks after dose change</li>
                    <li>• Once stable, check TSH annually</li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Dosing Considerations</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Young, healthy: Can start at full dose (1.6 mcg/kg/day)</li>
                      <li>• Elderly or cardiac disease: Start low (25-50 mcg), increase slowly</li>
                      <li>• Pregnancy: Increase dose by 30-50% (fetal brain development!)</li>
                    </ul>
                  </div>

                  <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-300 dark:border-orange-700 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Drug Interactions</h4>
                    <p className="text-sm mb-2">Separate levothyroxine from these by 4 hours:</p>
                    <ul className="text-sm space-y-1">
                      <li>• Iron supplements</li>
                      <li>• Calcium carbonate</li>
                      <li>• PPIs</li>
                      <li>• Cholestyramine</li>
                    </ul>
                  </div>

                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Important Pearls</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Don't treat subclinical hypothyroidism unless TSH {'>'} 10 or symptomatic</li>
                      <li>• Screen for hypothyroidism in pregnancy (increased miscarriage risk)</li>
                      <li>• Overtreatment → iatrogenic hyperthyroidism (AF risk, bone loss)</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ChronicThyroid
