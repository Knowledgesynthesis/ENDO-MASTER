import { useState } from 'react'
import { AlertCircle, CheckCircle, Info } from 'lucide-react'

const DKAModule = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [calcInputs, setCalcInputs] = useState({
    glucose: '',
    anionGap: '',
    ketones: '',
    pH: '',
    potassium: ''
  })
  const [calcResult, setCalcResult] = useState<string | null>(null)

  const calculateDKAvsHHS = () => {
    const glucose = parseFloat(calcInputs.glucose)
    const ag = parseFloat(calcInputs.anionGap)
    const pH = parseFloat(calcInputs.pH)

    if (isNaN(glucose) || isNaN(ag) || isNaN(pH)) {
      setCalcResult('Please enter valid numbers for all fields')
      return
    }

    if (glucose > 250 && ag > 12 && pH < 7.3 && calcInputs.ketones.toLowerCase() === 'positive') {
      setCalcResult('Classification: DIABETIC KETOACIDOSIS (DKA) - Gap acidosis with ketones')
    } else if (glucose > 600 && ag < 12 && pH > 7.3) {
      setCalcResult('Classification: HYPEROSMOLAR HYPERGLYCEMIC STATE (HHS) - High osmolality, minimal ketones')
    } else if (glucose > 250 && ag > 12) {
      setCalcResult('Classification: Likely DKA - Elevated glucose with anion gap acidosis')
    } else {
      setCalcResult('Classification: Does not clearly fit DKA or HHS criteria - Consider other diagnoses')
    }
  }

  const getPotassiumGuidance = () => {
    const k = parseFloat(calcInputs.potassium)
    if (isNaN(k)) return null

    if (k < 3.3) {
      return {
        level: 'CRITICAL - Hypokalemia',
        guidance: 'Hold insulin. Give potassium replacement first. Do NOT start insulin until K+ > 3.3 mEq/L.',
        color: 'bg-red-100 dark:bg-red-900/30 border-red-500'
      }
    } else if (k >= 3.3 && k < 5.0) {
      return {
        level: 'Normal/Low-Normal',
        guidance: 'Safe to start insulin. Add potassium to IV fluids (20-30 mEq/L). Monitor K+ closely.',
        color: 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-500'
      }
    } else if (k >= 5.0 && k < 5.5) {
      return {
        level: 'Upper Normal',
        guidance: 'Safe to start insulin. Hold potassium initially. Recheck K+ in 2 hours as it will drop.',
        color: 'bg-green-100 dark:bg-green-900/30 border-green-500'
      }
    } else {
      return {
        level: 'Hyperkalemia',
        guidance: 'Start insulin without added potassium. K+ will decrease with insulin therapy. Monitor closely.',
        color: 'bg-blue-100 dark:bg-blue-900/30 border-blue-500'
      }
    }
  }

  const kGuidance = getPotassiumGuidance()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        DKA & HHS Module
      </h1>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'dka-vs-hhs', label: 'DKA vs HHS' },
          { id: 'potassium', label: 'K+ Logic' },
          { id: 'management', label: 'Management' },
          { id: 'complications', label: 'Complications' }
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

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Diabetic Ketoacidosis (DKA)
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Diagnostic Criteria (ADA)
                </h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Glucose {'>'} 250 mg/dL</li>
                  <li>pH {'<'} 7.3 (arterial)</li>
                  <li>Bicarbonate {'<'} 18 mEq/L</li>
                  <li>Anion gap {'>'} 10-12</li>
                  <li>Positive serum or urine ketones</li>
                </ul>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Info className="text-blue-600 dark:text-blue-400 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Key Pathophysiology</h4>
                    <p className="text-blue-800 dark:text-blue-200 text-sm">
                      Insulin deficiency → Lipolysis → Free fatty acids → Hepatic ketogenesis →
                      β-hydroxybutyrate + acetoacetate → Anion gap metabolic acidosis
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Common Precipitating Factors
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium text-gray-900 dark:text-white">The "5 I's"</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                      <li>• Infection (most common)</li>
                      <li>• Infarction (MI, stroke)</li>
                      <li>• Insulin deficiency/omission</li>
                      <li>• Intoxication</li>
                      <li>• Infant/pregnancy</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium text-gray-900 dark:text-white">Other</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                      <li>• Pancreatitis</li>
                      <li>• Medications (steroids, SGLT2i)</li>
                      <li>• New-onset diabetes</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Hyperosmolar Hyperglycemic State (HHS)
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Diagnostic Criteria
                </h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  <li>Glucose typically {'>'} 600 mg/dL</li>
                  <li>pH {'>'} 7.3</li>
                  <li>Bicarbonate {'>'} 15 mEq/L</li>
                  <li>Serum osmolality {'>'} 320 mOsm/kg</li>
                  <li>Minimal or absent ketones</li>
                  <li>Altered mental status common</li>
                </ul>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="text-purple-600 dark:text-purple-400 mt-0.5" size={20} />
                  <div>
                    <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-1">DKA vs HHS Key Difference</h4>
                    <p className="text-purple-800 dark:text-purple-200 text-sm">
                      DKA = Ketones + gap acidosis. HHS = Extreme hyperglycemia + hyperosmolality with minimal acidosis.
                      HHS has higher mortality (15% vs 1-5%) due to older patient population and severe dehydration.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DKA vs HHS Calculator */}
      {activeTab === 'dka-vs-hhs' && (
        <div className="card">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            DKA vs HHS Classifier
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Enter synthetic lab values to practice differentiating DKA from HHS
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Glucose (mg/dL)
              </label>
              <input
                type="number"
                value={calcInputs.glucose}
                onChange={(e) => setCalcInputs({...calcInputs, glucose: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="e.g., 450"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Anion Gap
              </label>
              <input
                type="number"
                value={calcInputs.anionGap}
                onChange={(e) => setCalcInputs({...calcInputs, anionGap: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="e.g., 22"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                pH (arterial)
              </label>
              <input
                type="number"
                step="0.01"
                value={calcInputs.pH}
                onChange={(e) => setCalcInputs({...calcInputs, pH: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                placeholder="e.g., 7.17"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Ketones
              </label>
              <select
                value={calcInputs.ketones}
                onChange={(e) => setCalcInputs({...calcInputs, ketones: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option value="">Select...</option>
                <option value="positive">Positive</option>
                <option value="negative">Negative</option>
                <option value="trace">Trace</option>
              </select>
            </div>
          </div>

          <button
            onClick={calculateDKAvsHHS}
            className="btn-primary w-full md:w-auto"
          >
            Classify
          </button>

          {calcResult && (
            <div className="mt-6 p-4 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
              <div className="flex items-start space-x-2">
                <CheckCircle className="text-primary-600 dark:text-primary-400 mt-0.5" size={20} />
                <p className="text-primary-900 dark:text-primary-100 font-medium">{calcResult}</p>
              </div>
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">DKA Pattern</h3>
              <ul className="text-sm text-red-800 dark:text-red-200 space-y-1">
                <li>• Glucose: 250-600 mg/dL</li>
                <li>• Anion gap: {'>'} 12</li>
                <li>• pH: {'<'} 7.3</li>
                <li>• Ketones: Positive</li>
              </ul>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
              <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-2">HHS Pattern</h3>
              <ul className="text-sm text-orange-800 dark:text-orange-200 space-y-1">
                <li>• Glucose: {'>'} 600 mg/dL</li>
                <li>• Anion gap: {'<'} 12</li>
                <li>• pH: {'>'} 7.3</li>
                <li>• Ketones: Minimal/absent</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Potassium Logic */}
      {activeTab === 'potassium' && (
        <div className="card">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            DKA Potassium Navigator
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Critical decision-making for potassium management in DKA. Starting insulin before correcting
            hypokalemia can be life-threatening.
          </p>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Initial Potassium (mEq/L)
            </label>
            <input
              type="number"
              step="0.1"
              value={calcInputs.potassium}
              onChange={(e) => setCalcInputs({...calcInputs, potassium: e.target.value})}
              className="w-full md:w-1/2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              placeholder="e.g., 3.8"
            />
          </div>

          {kGuidance && (
            <div className={`${kGuidance.color} border-2 rounded-lg p-6`}>
              <h3 className="text-xl font-bold mb-3">{kGuidance.level}</h3>
              <p className="text-lg mb-4">{kGuidance.guidance}</p>

              <div className="bg-white/50 dark:bg-gray-900/50 rounded p-4 mt-4">
                <h4 className="font-semibold mb-2">Why this matters:</h4>
                <p className="text-sm">
                  Insulin drives potassium INTO cells, potentially causing life-threatening hypokalemia
                  and cardiac arrhythmias. Total body potassium is ALWAYS low in DKA, even if serum K+
                  appears normal (due to acidosis shifting K+ out of cells).
                </p>
              </div>
            </div>
          )}

          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
              Potassium Management Ladder
            </h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <div className="font-bold text-red-900 dark:text-red-100">{'<'} 3.3</div>
                <div className="text-sm text-red-800 dark:text-red-200">
                  ⚠️ HOLD INSULIN. Replace K+ until {'>'} 3.3 mEq/L
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <div className="font-bold text-yellow-900 dark:text-yellow-100">3.3-5.0</div>
                <div className="text-sm text-yellow-800 dark:text-yellow-200">
                  Start insulin + Add 20-30 mEq K+ per liter of IV fluid
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <div className="font-bold text-green-900 dark:text-green-100">5.0-5.5</div>
                <div className="text-sm text-green-800 dark:text-green-200">
                  Start insulin. Hold K+ initially, recheck in 2h
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <div className="font-bold text-blue-900 dark:text-blue-100">{'>'} 5.5</div>
                <div className="text-sm text-blue-800 dark:text-blue-200">
                  Start insulin without K+. Monitor closely
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Management Tab */}
      {activeTab === 'management' && (
        <div className="card">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            DKA Management Algorithm
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Educational overview of DKA management sequence (conceptual only, not medical advice)
          </p>

          <div className="space-y-4">
            <div className="border-l-4 border-primary-500 bg-gray-50 dark:bg-gray-800 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                1. Fluid Resuscitation
              </h3>
              <p className="text-gray-700 dark:text-gray-300 text-sm">
                Initial: 0.9% NaCl bolus for hemodynamic stabilization
                <br />
                Subsequent: 0.45% NaCl if corrected Na+ normal/high, 0.9% NaCl if low
                <br />
                Add dextrose when glucose {'<'} 200-250 mg/dL (to continue insulin for ketone clearance)
              </p>
            </div>

            <div className="border-l-4 border-green-500 bg-gray-50 dark:bg-gray-800 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                2. Potassium Replacement
              </h3>
              <p className="text-gray-700 dark:text-gray-300 text-sm">
                Check K+ before starting insulin
                <br />
                Goal: Keep K+ between 4-5 mEq/L throughout treatment
                <br />
                Most patients require 20-40 mEq K+ per hour
              </p>
            </div>

            <div className="border-l-4 border-blue-500 bg-gray-50 dark:bg-gray-800 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                3. Insulin Therapy
              </h3>
              <p className="text-gray-700 dark:text-gray-300 text-sm">
                IV regular insulin infusion (conceptually 0.1 units/kg/hr)
                <br />
                Goal: Decrease glucose by 50-75 mg/dL per hour
                <br />
                Continue until anion gap closes AND pH {'>'} 7.3 AND bicarb {'>'} 18
              </p>
            </div>

            <div className="border-l-4 border-yellow-500 bg-gray-50 dark:bg-gray-800 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                4. Treat Precipitating Cause
              </h3>
              <p className="text-gray-700 dark:text-gray-300 text-sm">
                Search for and treat underlying trigger (infection, MI, medication non-compliance, etc.)
              </p>
            </div>

            <div className="border-l-4 border-purple-500 bg-gray-50 dark:bg-gray-800 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                5. Transition to Subcutaneous Insulin
              </h3>
              <p className="text-gray-700 dark:text-gray-300 text-sm">
                When: DKA resolved (gap closed, pH {'>'} 7.3, HCO3 {'>'} 18) AND patient can eat
                <br />
                Important: Give subcutaneous insulin 1-2 hours BEFORE stopping IV insulin to prevent rebound DKA
              </p>
            </div>
          </div>

          <div className="mt-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="text-red-600 dark:text-red-400 mt-0.5" size={20} />
              <div>
                <h4 className="font-semibold text-red-900 dark:text-red-100 mb-1">Common Pitfalls</h4>
                <ul className="text-red-800 dark:text-red-200 text-sm space-y-1">
                  <li>• Starting insulin before checking/correcting K+ (can cause fatal arrhythmia)</li>
                  <li>• Stopping insulin when glucose normalizes (need to clear ketones!)</li>
                  <li>• Stopping IV insulin before SC insulin takes effect</li>
                  <li>• Over-aggressive fluid resuscitation (cerebral edema risk, especially in children)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Complications Tab */}
      {activeTab === 'complications' && (
        <div className="card">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            DKA Complications
          </h2>

          <div className="space-y-6">
            <div className="border border-red-300 dark:border-red-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-3">
                🧠 Cerebral Edema
              </h3>
              <div className="space-y-2 text-gray-700 dark:text-gray-300 text-sm">
                <p><strong>Risk factors:</strong> Children, new-onset diabetes, severe acidosis, rapid correction</p>
                <p><strong>Signs:</strong> Headache, altered mental status, bradycardia, papilledema</p>
                <p><strong>Prevention:</strong> Avoid over-aggressive hydration, gradual glucose correction</p>
                <p><strong>Treatment concept:</strong> Mannitol or hypertonic saline, hyperventilation</p>
              </div>
            </div>

            <div className="border border-yellow-300 dark:border-yellow-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-3">
                ⚡ Hypokalemia
              </h3>
              <div className="space-y-2 text-gray-700 dark:text-gray-300 text-sm">
                <p><strong>Mechanism:</strong> Insulin drives K+ into cells; total body K+ always depleted in DKA</p>
                <p><strong>Risk:</strong> Cardiac arrhythmias, respiratory muscle weakness</p>
                <p><strong>Prevention:</strong> Check K+ before insulin, aggressive K+ replacement</p>
              </div>
            </div>

            <div className="border border-blue-300 dark:border-blue-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
                🫁 Acute Lung Injury / ARDS
              </h3>
              <div className="space-y-2 text-gray-700 dark:text-gray-300 text-sm">
                <p><strong>Mechanism:</strong> Systemic inflammation, increased capillary permeability</p>
                <p><strong>Risk factors:</strong> Severe DKA, sepsis, aspiration</p>
              </div>
            </div>

            <div className="border border-green-300 dark:border-green-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-3">
                📊 Hypoglycemia
              </h3>
              <div className="space-y-2 text-gray-700 dark:text-gray-300 text-sm">
                <p><strong>Prevention:</strong> Add dextrose to fluids when glucose {'<'} 200-250 mg/dL</p>
                <p><strong>Important:</strong> Continue insulin despite low glucose (need to clear ketones)</p>
              </div>
            </div>

            <div className="border border-purple-300 dark:border-purple-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-100 mb-3">
                🔄 Rebound DKA
              </h3>
              <div className="space-y-2 text-gray-700 dark:text-gray-300 text-sm">
                <p><strong>Cause:</strong> Stopping IV insulin before SC insulin takes effect</p>
                <p><strong>Prevention:</strong> Give SC insulin 1-2 hours before stopping IV infusion</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DKAModule
