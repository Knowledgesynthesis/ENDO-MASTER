import { useState } from 'react'

const CalciumDisorders = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [calcInputs, setCalcInputs] = useState({ calcium: '', pth: '', vitD: '' })
  const [result, setResult] = useState<string | null>(null)

  const interpretCalciumPTH = () => {
    const ca = parseFloat(calcInputs.calcium)
    const pth = parseFloat(calcInputs.pth)

    if (isNaN(ca) || isNaN(pth)) {
      setResult('Please enter valid numbers')
      return
    }

    if (ca > 10.5 && pth > 65) {
      setResult('PRIMARY HYPERPARATHYROIDISM - High Ca + High PTH')
    } else if (ca > 10.5 && pth < 20) {
      setResult('PTH-INDEPENDENT HYPERCALCEMIA - High Ca + Low PTH (malignancy, vitamin D toxicity, etc.)')
    } else if (ca < 8.5 && pth > 65) {
      setResult('SECONDARY HYPERPARATHYROIDISM - Low Ca + High PTH (vitamin D deficiency, CKD)')
    } else if (ca < 8.5 && pth < 20) {
      setResult('HYPOPARATHYROIDISM - Low Ca + Low PTH')
    } else {
      setResult('Values in normal/borderline range - clinical correlation needed')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Calcium Disorders</h1>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'hypercalcemia', label: 'Hypercalcemia' },
          { id: 'hypocalcemia', label: 'Hypocalcemia' },
          { id: 'interpreter', label: 'Ca-PTH Interpreter' }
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
            <h2 className="text-2xl font-semibold mb-4">Calcium Homeostasis</h2>
            <p className="mb-4">
              Calcium regulation involves PTH, vitamin D, and calcitonin. Understanding the Ca-PTH axis
              is key to diagnosing calcium disorders.
            </p>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h3 className="font-semibold mb-2">Key Hormones</h3>
              <ul className="space-y-2 text-sm">
                <li><strong>PTH:</strong> Increases Ca (bone resorption, renal reabsorption, ↑ 1,25-vit D)</li>
                <li><strong>Vitamin D:</strong> Increases Ca absorption from gut</li>
                <li><strong>Calcitonin:</strong> Lowers Ca (opposes PTH) - minor role in humans</li>
              </ul>
            </div>

            <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-4">
              <p className="text-sm">
                <strong>Clinical Pearl:</strong> Always correct calcium for albumin! Formula: Corrected Ca =
                measured Ca + 0.8 × (4 - albumin). Or use ionized calcium directly.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'hypercalcemia' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Hypercalcemia</h2>

            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 mb-4">
              <p className="text-sm">
                <strong>"Stones, Bones, Groans, Psychiatric Overtones"</strong> - Classic mnemonic for hypercalcemia symptoms
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Clinical Manifestations</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Stones</p>
                    <p className="text-sm">Kidney stones, nephrocalcinosis</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Bones</p>
                    <p className="text-sm">Bone pain, osteoporosis, fractures</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Groans</p>
                    <p className="text-sm">Constipation, nausea, abdominal pain, peptic ulcers</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium mb-1">Psychiatric Overtones</p>
                    <p className="text-sm">Confusion, depression, fatigue, memory loss</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Etiology (PTH-Based Approach)</h3>

                <div className="space-y-3">
                  <div className="border-l-4 border-green-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">PTH-Mediated (High Ca, High PTH)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• <strong>Primary hyperparathyroidism</strong> - Most common outpatient cause</li>
                      <li>• <strong>Tertiary hyperparathyroidism</strong> - Chronic kidney disease</li>
                      <li>• <strong>Familial hypocalciuric hypercalcemia (FHH)</strong> - Benign, no treatment needed</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-purple-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">PTH-Independent (High Ca, Low PTH)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• <strong>Malignancy</strong> - Most common inpatient cause (PTHrP, osteolytic lesions)</li>
                      <li>• <strong>Vitamin D toxicity</strong></li>
                      <li>• <strong>Granulomatous diseases</strong> - Sarcoid, TB (ectopic 1,25-vit D production)</li>
                      <li>• <strong>Medications</strong> - Thiazides, lithium, vitamin A</li>
                      <li>• <strong>Immobilization</strong></li>
                      <li>• <strong>Milk-alkali syndrome</strong></li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Primary Hyperparathyroidism</h3>
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <ul className="text-sm space-y-1">
                    <li>• <strong>Classic labs:</strong> ↑ Ca, ↑ PTH, ↓ PO4, ↑ urine calcium</li>
                    <li>• <strong>Cause:</strong> Parathyroid adenoma (85%), hyperplasia (15%), carcinoma (rare)</li>
                    <li>• <strong>Diagnosis:</strong> Parathyroid imaging (sestamibi scan, ultrasound)</li>
                    <li>• <strong>Treatment:</strong> Parathyroidectomy (definitive)</li>
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Acute Management (Severe Hypercalcemia)</h3>
                <div className="space-y-2">
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-3">
                    <p className="font-semibold text-sm mb-1">1. IV Fluids (Normal Saline)</p>
                    <p className="text-sm">Aggressive hydration - hypercalcemia causes nephrogenic DI</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-3">
                    <p className="font-semibold text-sm mb-1">2. Calcitonin</p>
                    <p className="text-sm">Rapid onset (hours) but tachyphylaxis develops</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-3">
                    <p className="font-semibold text-sm mb-1">3. Bisphosphonates</p>
                    <p className="text-sm">Zoledronic acid - takes 2-4 days but longer duration</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-3">
                    <p className="font-semibold text-sm mb-1">4. Treat Underlying Cause</p>
                    <p className="text-sm">Malignancy, vitamin D toxicity, etc.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'hypocalcemia' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Hypocalcemia</h2>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Clinical Manifestations</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Chvostek Sign</h4>
                    <p className="text-sm">Facial muscle twitching when tapping facial nerve anterior to ear</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Trousseau Sign</h4>
                    <p className="text-sm">Carpal spasm when BP cuff inflated above systolic for 3 min</p>
                  </div>
                </div>
                <div className="mt-3 bg-gray-50 dark:bg-gray-800 p-4 rounded">
                  <p className="font-medium mb-2">Other Symptoms</p>
                  <ul className="text-sm space-y-1">
                    <li>• Paresthesias (perioral, fingers, toes)</li>
                    <li>• Muscle cramps, tetany</li>
                    <li>• Seizures (severe)</li>
                    <li>• Prolonged QT interval (risk of arrhythmias)</li>
                    <li>• Laryngospasm (life-threatening)</li>
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Etiology</h3>
                <div className="space-y-3">
                  <div className="border-l-4 border-blue-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Hypoparathyroidism (Low Ca, Low PTH)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Post-surgical (thyroidectomy, parathyroidectomy)</li>
                      <li>• Autoimmune</li>
                      <li>• Genetic (DiGeorge syndrome)</li>
                      <li>• Hypomagnesemia (impairs PTH secretion)</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-green-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Vitamin D Deficiency (Low Ca, High PTH)</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Inadequate intake/sun exposure</li>
                      <li>• Malabsorption</li>
                      <li>• Chronic kidney disease (can't activate vitamin D)</li>
                      <li>• Liver disease</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-purple-500 bg-gray-50 dark:bg-gray-800 p-4">
                    <h4 className="font-semibold mb-2">Other Causes</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Chronic kidney disease</li>
                      <li>• Acute pancreatitis</li>
                      <li>• Rhabdomyolysis (Ca precipitates in muscle)</li>
                      <li>• Medications (bisphosphonates, denosumab, foscarnet)</li>
                      <li>• Hungry bone syndrome (post-parathyroidectomy)</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Management Approach</h3>
                <div className="space-y-2">
                  <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-3">
                    <p className="font-semibold text-sm mb-1">Acute Symptomatic Hypocalcemia</p>
                    <p className="text-sm">IV calcium gluconate. Monitor for arrhythmias (prolonged QT).</p>
                  </div>
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 p-3">
                    <p className="font-semibold text-sm mb-1">Check and Correct Magnesium!</p>
                    <p className="text-sm">Hypocalcemia won't correct if Mg is low (PTH secretion impaired)</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-3">
                    <p className="font-semibold text-sm mb-1">Chronic Management</p>
                    <p className="text-sm">Oral calcium + vitamin D supplementation</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'interpreter' && (
        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">Calcium-PTH Axis Interpreter</h2>
          <p className="mb-6">Enter lab values to interpret calcium disorders (educational tool)</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Calcium (mg/dL)
                <span className="text-xs text-gray-500 ml-1">(Normal: 8.5-10.5)</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={calcInputs.calcium}
                onChange={(e) => setCalcInputs({...calcInputs, calcium: e.target.value})}
                className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800"
                placeholder="e.g., 11.2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                PTH (pg/mL)
                <span className="text-xs text-gray-500 ml-1">(Normal: 15-65)</span>
              </label>
              <input
                type="number"
                value={calcInputs.pth}
                onChange={(e) => setCalcInputs({...calcInputs, pth: e.target.value})}
                className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800"
                placeholder="e.g., 85"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                25-OH Vitamin D (ng/mL)
                <span className="text-xs text-gray-500 ml-1">(Optional)</span>
              </label>
              <input
                type="number"
                value={calcInputs.vitD}
                onChange={(e) => setCalcInputs({...calcInputs, vitD: e.target.value})}
                className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800"
                placeholder="e.g., 15"
              />
            </div>
          </div>

          <button onClick={interpretCalciumPTH} className="btn-primary">
            Interpret
          </button>

          {result && (
            <div className="mt-6 p-4 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
              <p className="font-semibold mb-2">Interpretation:</p>
              <p className="text-lg">{result}</p>
            </div>
          )}

          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Ca-PTH Axis Reference</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-lg p-4">
                <p className="font-semibold mb-2">↑ Ca + ↑ PTH</p>
                <ul className="text-sm space-y-1">
                  <li>• Primary hyperparathyroidism</li>
                  <li>• Familial hypocalciuric hypercalcemia</li>
                  <li>• Tertiary hyperparathyroidism</li>
                </ul>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-300 dark:border-purple-700 rounded-lg p-4">
                <p className="font-semibold mb-2">↑ Ca + ↓ PTH</p>
                <ul className="text-sm space-y-1">
                  <li>• Malignancy (PTHrP)</li>
                  <li>• Vitamin D toxicity</li>
                  <li>• Granulomatous disease</li>
                  <li>• Milk-alkali syndrome</li>
                </ul>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-300 dark:border-blue-700 rounded-lg p-4">
                <p className="font-semibold mb-2">↓ Ca + ↑ PTH</p>
                <ul className="text-sm space-y-1">
                  <li>• Vitamin D deficiency (most common)</li>
                  <li>• Chronic kidney disease</li>
                  <li>• Malabsorption</li>
                </ul>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg p-4">
                <p className="font-semibold mb-2">↓ Ca + ↓ PTH</p>
                <ul className="text-sm space-y-1">
                  <li>• Hypoparathyroidism</li>
                  <li>• Hypomagnesemia</li>
                  <li>• Post-surgical</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CalciumDisorders
