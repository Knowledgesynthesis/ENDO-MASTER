import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'

const AdrenalDisorders = () => {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Adrenal Disorders
      </h1>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'addison', label: 'Addison Disease' },
          { id: 'crisis', label: 'Adrenal Crisis' },
          { id: 'diagnosis', label: 'Diagnosis' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
              activeTab === tab.id
                ? 'bg-primary-600 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Adrenal Insufficiency Overview</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              Adrenal insufficiency results from inadequate production of cortisol (and often aldosterone).
              Can be primary (adrenal gland failure) or secondary/tertiary (pituitary/hypothalamic dysfunction).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-700 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">
                  Primary (Addison Disease)
                </h3>
                <ul className="text-sm text-red-800 dark:text-red-200 space-y-1">
                  <li>• Adrenal gland destruction</li>
                  <li>• Low cortisol + low aldosterone</li>
                  <li>• High ACTH (no feedback)</li>
                  <li>• Hyperpigmentation</li>
                  <li>• Hyponatremia + hyperkalemia</li>
                </ul>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-300 dark:border-blue-700 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  Secondary/Tertiary
                </h3>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <li>• Pituitary/hypothalamic dysfunction</li>
                  <li>• Low cortisol, normal aldosterone</li>
                  <li>• Low/normal ACTH</li>
                  <li>• No hyperpigmentation</li>
                  <li>• No hyperkalemia</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="card bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="text-yellow-600 dark:text-yellow-400 mt-1" size={24} />
              <div>
                <h3 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
                  Key Clinical Pearl
                </h3>
                <p className="text-yellow-800 dark:text-yellow-200">
                  Think of adrenal insufficiency in any patient with unexplained hypotension,
                  hyponatremia, or hypoglycemia. Adrenal crisis is life-threatening and requires
                  immediate empiric treatment - do not wait for cosyntropin test results.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'addison' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Addison Disease (Primary Adrenal Insufficiency)</h2>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Etiology</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li><strong>Autoimmune (80% in developed countries):</strong> Anti-21-hydroxylase antibodies</li>
                  <li><strong>Infections:</strong> TB (most common worldwide), HIV, fungal</li>
                  <li><strong>Infiltrative:</strong> Metastatic cancer, lymphoma, sarcoidosis</li>
                  <li><strong>Hemorrhage:</strong> Waterhouse-Friderichsen syndrome (meningococcemia), anticoagulation</li>
                  <li><strong>Medications:</strong> Ketoconazole, etomidate, rifampin</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Clinical Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Constitutional</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Fatigue, weakness (100%)</li>
                      <li>• Weight loss</li>
                      <li>• Anorexia</li>
                      <li>• Nausea, vomiting</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Hyperpigmentation</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Palmar creases</li>
                      <li>• Buccal mucosa</li>
                      <li>• Scars</li>
                      <li>• Sun-exposed areas</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Cardiovascular</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Hypotension</li>
                      <li>• Orthostatic changes</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Abdominal</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Salt craving</li>
                      <li>• Abdominal pain</li>
                      <li>• Diarrhea</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Laboratory Findings</h3>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li><strong>Hyponatremia:</strong> Cortisol and aldosterone deficiency</li>
                    <li><strong>Hyperkalemia:</strong> Aldosterone deficiency (not seen in secondary AI)</li>
                    <li><strong>Hypoglycemia:</strong> More common in children</li>
                    <li><strong>Mild acidosis:</strong> Type 4 RTA pattern</li>
                    <li><strong>Elevated BUN:</strong> Volume depletion</li>
                    <li><strong>Eosinophilia, lymphocytosis:</strong> Sometimes present</li>
                    <li><strong>Hypercalcemia:</strong> Occasionally</li>
                  </ul>
                </div>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
                  Why Hyperpigmentation?
                </h3>
                <p className="text-sm text-purple-800 dark:text-purple-200">
                  Loss of cortisol negative feedback → ↑ ACTH from pituitary. ACTH is derived from
                  POMC (pro-opiomelanocortin), which also produces MSH (melanocyte-stimulating hormone).
                  High ACTH levels stimulate melanocytes → hyperpigmentation. Only occurs in PRIMARY
                  adrenal insufficiency (where ACTH is high).
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'crisis' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Adrenal Crisis</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              Life-threatening acute adrenal insufficiency with cardiovascular collapse.
              Mortality approaches 100% if untreated.
            </p>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Precipitating Factors</h3>
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-red-900 dark:text-red-100">
                    <li>• Infection/sepsis (most common)</li>
                    <li>• Trauma, surgery</li>
                    <li>• MI, stroke</li>
                    <li>• Abrupt steroid withdrawal</li>
                    <li>• Bilateral adrenal hemorrhage</li>
                    <li>• GI illness (vomiting/diarrhea)</li>
                    <li>• Pregnancy/postpartum</li>
                    <li>• Medications (etomidate, rifampin)</li>
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Clinical Presentation</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border-l-4 border-red-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <p className="font-semibold mb-2">Classic Triad</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>1. Hypotension unresponsive to fluids/pressors</li>
                      <li>2. Hyponatremia</li>
                      <li>3. Hyperkalemia (primary AI only)</li>
                    </ul>
                  </div>
                  <div className="border-l-4 border-orange-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <p className="font-semibold mb-2">Other Features</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Fever</li>
                      <li>• Altered mental status</li>
                      <li>• Abdominal pain (can mimic surgical abdomen)</li>
                      <li>• Nausea, vomiting</li>
                      <li>• Hypoglycemia</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">
              Management of Adrenal Crisis (Educational - Conceptual Only)
            </h2>

            <div className="space-y-3">
              <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4">
                <h3 className="font-semibold text-red-900 dark:text-red-100 mb-1">
                  1. Immediate IV Hydrocortisone (DO NOT DELAY!)
                </h3>
                <p className="text-sm text-red-800 dark:text-red-200">
                  Give hydrocortisone 100 mg IV bolus immediately. At this dose, has both glucocorticoid
                  AND mineralocorticoid activity. Do not wait for cosyntropin test results - crisis is
                  life-threatening. Can draw cortisol and ACTH before giving steroids if possible, but
                  DO NOT DELAY treatment.
                </p>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 border-l-4 border-orange-500 p-4">
                <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-1">
                  2. Aggressive IV Fluid Resuscitation
                </h3>
                <p className="text-sm text-orange-800 dark:text-orange-200">
                  0.9% NaCl with dextrose (for hypoglycemia). Patients are profoundly volume depleted.
                  May need 2-3 L rapidly, then continue at high rate.
                </p>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 p-4">
                <h3 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                  3. Correct Hypoglycemia
                </h3>
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  Dextrose bolus if symptomatic hypoglycemia, then maintain with D5 in fluids.
                </p>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-4">
                <h3 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                  4. Treat Precipitating Cause
                </h3>
                <p className="text-sm text-green-800 dark:text-green-200">
                  Search for and treat underlying trigger (infection most common). Broad-spectrum
                  antibiotics if sepsis suspected.
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                  5. Continue Hydrocortisone
                </h3>
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  After initial bolus, continue hydrocortisone (typically 50-100 mg IV q6-8h).
                  Taper as patient stabilizes. No need for mineralocorticoid initially (high-dose
                  hydrocortisone provides enough).
                </p>
              </div>
            </div>

            <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="text-red-600 dark:text-red-400 mt-0.5" size={20} />
                <div>
                  <p className="font-semibold text-red-900 dark:text-red-100 mb-1">Critical Pearls</p>
                  <ul className="text-sm text-red-800 dark:text-red-200 space-y-1">
                    <li>• NEVER delay steroids to do a cosyntropin test in suspected adrenal crisis</li>
                    <li>• Hydrocortisone (not dexamethasone) preferred - has mineralocorticoid activity</li>
                    <li>• Patients on chronic steroids need stress-dose coverage for illness/surgery</li>
                    <li>• Hypotension in adrenal crisis may not respond to pressors without steroids</li>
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

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Cosyntropin (ACTH) Stimulation Test</h3>
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <p className="text-sm text-blue-900 dark:text-blue-100 mb-3">
                    <strong>Gold standard test for diagnosing adrenal insufficiency</strong>
                  </p>
                  <div className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                    <p><strong>Protocol:</strong></p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>Draw baseline cortisol and ACTH</li>
                      <li>Give cosyntropin (synthetic ACTH) 250 mcg IV or IM</li>
                      <li>Draw cortisol at 30 and 60 minutes</li>
                    </ol>
                    <p className="mt-2"><strong>Interpretation:</strong></p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Normal: Cortisol rises to {'>'} 18-20 mcg/dL at 30 or 60 min</li>
                      <li>Abnormal: Peak cortisol {'<'} 18 mcg/dL → adrenal insufficiency</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Distinguishing Primary vs Secondary/Tertiary</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
                    <thead className="bg-gray-100 dark:bg-gray-800">
                      <tr>
                        <th className="p-2 text-left">Feature</th>
                        <th className="p-2 text-left">Primary (Addison)</th>
                        <th className="p-2 text-left">Secondary/Tertiary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      <tr>
                        <td className="p-2 font-medium">ACTH</td>
                        <td className="p-2">Elevated ({'>'} 100 pg/mL)</td>
                        <td className="p-2">Low or inappropriately normal</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-medium">Aldosterone</td>
                        <td className="p-2">Low</td>
                        <td className="p-2">Normal</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-medium">Hyperkalemia</td>
                        <td className="p-2">Yes</td>
                        <td className="p-2">No</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-medium">Hyperpigmentation</td>
                        <td className="p-2">Yes</td>
                        <td className="p-2">No</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-medium">Cosyntropin test</td>
                        <td className="p-2">Abnormal (no cortisol rise)</td>
                        <td className="p-2">May be normal early; abnormal if chronic</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Additional Workup for Primary AI</h3>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li><strong>21-hydroxylase antibodies:</strong> Positive in autoimmune Addison</li>
                    <li><strong>Plasma renin:</strong> Elevated (aldosterone deficiency)</li>
                    <li><strong>CT abdomen:</strong> Look for adrenal enlargement (infection, hemorrhage, infiltration) vs atrophy (autoimmune)</li>
                    <li><strong>Screen for other autoimmune diseases:</strong> Thyroid, diabetes, vitiligo (polyglandular syndrome)</li>
                  </ul>
                </div>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
                  Clinical Pearl: Secondary AI from Chronic Steroids
                </h3>
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  Most common cause of secondary AI is chronic exogenous steroid use (suppresses
                  HPA axis). Risk increases with prednisone {'>'} 20 mg/day for {'>'} 3 weeks or
                  {'>'} 5 mg/day for {'>'} 1 month. Always consider stress-dose steroids in these
                  patients during illness or surgery.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdrenalDisorders
