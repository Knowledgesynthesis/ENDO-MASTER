import { useState } from 'react'

const CushingSyndrome = () => {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Cushing Syndrome</h1>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'diagnosis', label: 'Diagnosis' },
          { id: 'workup', label: 'Workup Algorithm' }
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
            <h2 className="text-2xl font-semibold mb-4">Cushing Syndrome Overview</h2>
            <p className="mb-4">
              Cushing syndrome results from chronic exposure to excess cortisol. Can be ACTH-dependent
              (pituitary/ectopic) or ACTH-independent (adrenal).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-300 dark:border-blue-700 rounded-lg p-4">
                <h3 className="font-semibold mb-2">ACTH-Dependent (80%)</h3>
                <ul className="text-sm space-y-1">
                  <li>• <strong>Cushing disease</strong> - Pituitary adenoma (70%)</li>
                  <li>• <strong>Ectopic ACTH</strong> - Small cell lung CA, carcinoid (10%)</li>
                  <li>• High cortisol + High ACTH</li>
                </ul>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-300 dark:border-purple-700 rounded-lg p-4">
                <h3 className="font-semibold mb-2">ACTH-Independent (20%)</h3>
                <ul className="text-sm space-y-1">
                  <li>• <strong>Adrenal adenoma</strong> - Most common</li>
                  <li>• <strong>Adrenal carcinoma</strong> - Aggressive</li>
                  <li>• <strong>Micronodular hyperplasia</strong> - Rare</li>
                  <li>• High cortisol + Low ACTH</li>
                </ul>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3">Clinical Features</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <p className="font-medium mb-2">Classic Signs</p>
                  <ul className="text-sm space-y-1">
                    <li>• Central obesity</li>
                    <li>• Moon facies</li>
                    <li>• Buffalo hump</li>
                    <li>• Supraclavicular fat pads</li>
                  </ul>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <p className="font-medium mb-2">Skin Changes</p>
                  <ul className="text-sm space-y-1">
                    <li>• Purple striae ({'>'} 1 cm wide)</li>
                    <li>• Thin skin, easy bruising</li>
                    <li>• Poor wound healing</li>
                    <li>• Acne, hirsutism</li>
                  </ul>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <p className="font-medium mb-2">Metabolic</p>
                  <ul className="text-sm space-y-1">
                    <li>• Hyperglycemia/diabetes</li>
                    <li>• Hypertension</li>
                    <li>• Hyperlipidemia</li>
                    <li>• Osteoporosis</li>
                  </ul>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <p className="font-medium mb-2">Musculoskeletal</p>
                  <ul className="text-sm space-y-1">
                    <li>• Proximal muscle weakness</li>
                    <li>• Osteoporosis, fractures</li>
                  </ul>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <p className="font-medium mb-2">Psychiatric</p>
                  <ul className="text-sm space-y-1">
                    <li>• Depression</li>
                    <li>• Anxiety</li>
                    <li>• Cognitive impairment</li>
                    <li>• Psychosis (rare)</li>
                  </ul>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <p className="font-medium mb-2">Other</p>
                  <ul className="text-sm space-y-1">
                    <li>• Menstrual irregularities</li>
                    <li>• Decreased libido</li>
                    <li>• Immunosuppression</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'diagnosis' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Diagnostic Approach</h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Step 1: Screening Tests (Confirm Hypercortisolism)</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Use at least TWO different tests to confirm Cushing syndrome
                </p>

                <div className="space-y-3">
                  <div className="border-l-4 border-blue-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">24-Hour Urine Free Cortisol (UFC)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Elevated in Cushing syndrome</li>
                      <li>• Need to collect entire 24h (check with creatinine)</li>
                      <li>• Can have false positives (depression, alcohol, stress)</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-green-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Late-Night Salivary Cortisol</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Elevated in Cushing (loss of diurnal variation)</li>
                      <li>• Collect saliva at 11 PM - midnight</li>
                      <li>• Convenient, good sensitivity/specificity</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-purple-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Low-Dose Dexamethasone Suppression Test (LDDST)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• <strong>Overnight 1-mg test:</strong> Give 1 mg dex at 11 PM, check cortisol at 8 AM</li>
                      <li>• <strong>Normal:</strong> AM cortisol {'<'} 1.8 mcg/dL (suppressed)</li>
                      <li>• <strong>Cushing:</strong> AM cortisol remains elevated (no suppression)</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-4">
                <p className="text-sm">
                  <strong>Important:</strong> Pseudo-Cushing states (depression, alcoholism, obesity) can cause
                  false positives. If screening positive, repeat testing and consider clinical context.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'workup' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Cushing Workup Algorithm</h2>

            <div className="space-y-4">
              <div className="bg-primary-50 dark:bg-primary-900/20 border-2 border-primary-300 dark:border-primary-700 rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-2">Step 2: Measure ACTH</h3>
                <p className="text-sm mb-2">After confirming hypercortisolism, check plasma ACTH to determine if ACTH-dependent or independent</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border-2 border-blue-400 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3">
                    ACTH {'>'} 20 pg/mL → ACTH-Dependent
                  </h3>
                  <p className="text-sm mb-2">Proceed to Step 3: Localize source</p>

                  <div className="mt-4 space-y-2">
                    <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded">
                      <p className="font-semibold text-sm mb-1">High-Dose Dexamethasone Suppression Test</p>
                      <ul className="text-xs space-y-1">
                        <li>• Pituitary (Cushing disease): Cortisol suppresses {'>'} 50%</li>
                        <li>• Ectopic ACTH: No suppression</li>
                      </ul>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded">
                      <p className="font-semibold text-sm mb-1">CRH Stimulation Test</p>
                      <ul className="text-xs space-y-1">
                        <li>• Pituitary: ACTH and cortisol rise</li>
                        <li>• Ectopic: No response</li>
                      </ul>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded">
                      <p className="font-semibold text-sm mb-1">Imaging</p>
                      <ul className="text-xs space-y-1">
                        <li>• Pituitary MRI (look for adenoma)</li>
                        <li>• Chest/abdominal CT (ectopic sources)</li>
                        <li>• Inferior petrosal sinus sampling (if needed)</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="border-2 border-purple-400 rounded-lg p-4">
                  <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-3">
                    ACTH {'<'} 5 pg/mL → ACTH-Independent
                  </h3>
                  <p className="text-sm mb-2">Adrenal source - proceed to imaging</p>

                  <div className="mt-4 space-y-2">
                    <div className="bg-purple-50 dark:bg-purple-900/30 p-3 rounded">
                      <p className="font-semibold text-sm mb-1">Adrenal CT or MRI</p>
                      <ul className="text-xs space-y-1">
                        <li>• Look for adenoma (usually unilateral)</li>
                        <li>• Carcinoma: Large, irregular, invasive</li>
                        <li>• Bilateral hyperplasia (rare)</li>
                      </ul>
                    </div>

                    <div className="bg-purple-50 dark:bg-purple-900/30 p-3 rounded">
                      <p className="font-semibold text-sm mb-1">Adenoma vs Carcinoma</p>
                      <ul className="text-xs space-y-1">
                        <li>• Adenoma: {'<'} 4 cm, homogeneous</li>
                        <li>• Carcinoma: {'>'} 6 cm, heterogeneous, vascular invasion</li>
                        <li>• Check DHEA-S (elevated in carcinoma)</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-lg p-4 mt-6">
                <h3 className="font-semibold mb-2">Summary Algorithm</h3>
                <div className="space-y-2 text-sm">
                  <p>1. <strong>Screen:</strong> 24h UFC, late-night salivary cortisol, or 1-mg dex suppression (use {'≥'} 2 tests)</p>
                  <p>2. <strong>Confirm:</strong> If positive, repeat or use alternative test</p>
                  <p>3. <strong>Measure ACTH:</strong> Determine if ACTH-dependent or independent</p>
                  <p>4. <strong>Localize:</strong></p>
                  <ul className="ml-6 space-y-1">
                    <li>• ACTH-dependent: High-dose dex suppression, CRH stim, pituitary MRI, ± IPSS</li>
                    <li>• ACTH-independent: Adrenal imaging</li>
                  </ul>
                  <p>5. <strong>Treatment:</strong> Surgical resection (pituitary, adrenal) or treat underlying ectopic source</p>
                </div>
              </div>

              <div className="bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg p-4">
                <p className="text-sm">
                  <strong>Clinical Pearl:</strong> Cushing disease (pituitary) is most common cause of endogenous
                  Cushing syndrome. However, exogenous glucocorticoid use is the most common cause of Cushing
                  syndrome overall.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CushingSyndrome
