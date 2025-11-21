import { useState } from 'react'
import { AlertTriangle, Thermometer, Activity, Brain } from 'lucide-react'

const ThyroidEmergencies = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [stormInputs, setStormInputs] = useState({
    temp: '',
    hr: '',
    cns: '',
    precipitant: ''
  })
  const [stormScore, setStormScore] = useState<string | null>(null)

  const calculateStormScore = () => {
    const temp = parseFloat(stormInputs.temp)
    const hr = parseInt(stormInputs.hr)
    let score = 0

    // Temperature scoring
    if (temp >= 40) score += 3
    else if (temp >= 38.5) score += 2
    else if (temp >= 37.5) score += 1

    // Heart rate scoring
    if (hr >= 140) score += 3
    else if (hr >= 120) score += 2
    else if (hr >= 100) score += 1

    // CNS effects
    if (stormInputs.cns === 'severe') score += 3
    else if (stormInputs.cns === 'moderate') score += 2
    else if (stormInputs.cns === 'mild') score += 1

    // Precipitant
    if (stormInputs.precipitant === 'yes') score += 1

    if (score >= 7) {
      setStormScore('HIGH SUSPICION for Thyroid Storm - Requires immediate intervention')
    } else if (score >= 4) {
      setStormScore('MODERATE SUSPICION - Consider thyroid storm in differential')
    } else {
      setStormScore('LOW SUSPICION - Less likely but consider other causes')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Thyroid Emergencies
      </h1>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'thyroid-storm', label: 'Thyroid Storm' },
          { id: 'myxedema', label: 'Myxedema Coma' },
          { id: 'comparison', label: 'Comparison' }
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

      {/* Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Thyroid Emergencies Overview
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              Thyroid emergencies represent life-threatening extremes of thyroid hormone excess (thyroid storm)
              and deficiency (myxedema coma). Both are clinical diagnoses and require immediate treatment.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-700 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Thermometer className="text-red-600 dark:text-red-400" size={24} />
                  <h3 className="text-lg font-semibold text-red-900 dark:text-red-100">
                    Thyroid Storm
                  </h3>
                </div>
                <p className="text-red-800 dark:text-red-200 text-sm mb-2">
                  Life-threatening thyrotoxicosis with multi-system decompensation
                </p>
                <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                  <li>• Fever (often {'>'} 38.5°C)</li>
                  <li>• Tachycardia (HR {'>'} 140)</li>
                  <li>• CNS dysfunction</li>
                  <li>• Mortality: 10-30% if untreated</li>
                </ul>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-300 dark:border-blue-700 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Brain className="text-blue-600 dark:text-blue-400" size={24} />
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100">
                    Myxedema Coma
                  </h3>
                </div>
                <p className="text-blue-800 dark:text-blue-200 text-sm mb-2">
                  Severe hypothyroidism with altered mental status
                </p>
                <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <li>• Hypothermia ({'<'} 35°C)</li>
                  <li>• Bradycardia</li>
                  <li>• Hypoventilation</li>
                  <li>• Mortality: 30-60%</li>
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
                  Both thyroid storm and myxedema coma are CLINICAL diagnoses. Lab confirmation takes
                  too long - treatment must begin immediately based on clinical presentation. Do not wait
                  for TSH/T4 results to start treatment.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Thyroid Storm */}
      {activeTab === 'thyroid-storm' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Thyroid Storm
            </h2>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Clinical Features
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium text-gray-900 dark:text-white mb-1">
                      <Thermometer className="inline mr-2" size={16} />
                      Thermoregulatory
                    </p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Fever (38.5-41°C)</li>
                      <li>• Diaphoresis</li>
                      <li>• Heat intolerance</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium text-gray-900 dark:text-white mb-1">
                      <Activity className="inline mr-2" size={16} />
                      Cardiovascular
                    </p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Tachycardia (HR {'>'} 140)</li>
                      <li>• Atrial fibrillation</li>
                      <li>• Heart failure</li>
                      <li>• Hypotension (late)</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium text-gray-900 dark:text-white mb-1">
                      <Brain className="inline mr-2" size={16} />
                      CNS
                    </p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Agitation/anxiety</li>
                      <li>• Confusion/delirium</li>
                      <li>• Psychosis</li>
                      <li>• Seizures (rare)</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium text-gray-900 dark:text-white mb-1">GI</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Nausea/vomiting</li>
                      <li>• Diarrhea</li>
                      <li>• Abdominal pain</li>
                      <li>• Jaundice (severe cases)</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Precipitating Factors
                </h3>
                <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-orange-900 dark:text-orange-100">
                    <li>• Infection (most common)</li>
                    <li>• Thyroid surgery</li>
                    <li>• Radioiodine therapy</li>
                    <li>• Medication non-compliance</li>
                    <li>• Trauma</li>
                    <li>• DKA</li>
                    <li>• MI/stroke</li>
                    <li>• Iodine load (contrast)</li>
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Lab Findings
                </h3>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                    <li>• <strong>TSH:</strong> Undetectable</li>
                    <li>• <strong>Free T4/T3:</strong> Markedly elevated</li>
                    <li>• <strong>Other:</strong> Hyperglycemia, hypercalcemia, elevated LFTs, leukocytosis</li>
                  </ul>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 italic">
                    Note: Labs may not distinguish uncomplicated thyrotoxicosis from storm - clinical diagnosis!
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Thyroid Storm Scoring Tool
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Use clinical features to assess likelihood of thyroid storm (educational tool)
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-2">Temperature (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  value={stormInputs.temp}
                  onChange={(e) => setStormInputs({...stormInputs, temp: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800"
                  placeholder="e.g., 39.5"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Heart Rate (bpm)</label>
                <input
                  type="number"
                  value={stormInputs.hr}
                  onChange={(e) => setStormInputs({...stormInputs, hr: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800"
                  placeholder="e.g., 145"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">CNS Effects</label>
                <select
                  value={stormInputs.cns}
                  onChange={(e) => setStormInputs({...stormInputs, cns: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800"
                >
                  <option value="">Select...</option>
                  <option value="none">None</option>
                  <option value="mild">Mild (agitation)</option>
                  <option value="moderate">Moderate (confusion)</option>
                  <option value="severe">Severe (delirium/seizure)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Precipitating Event?</label>
                <select
                  value={stormInputs.precipitant}
                  onChange={(e) => setStormInputs({...stormInputs, precipitant: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800"
                >
                  <option value="">Select...</option>
                  <option value="yes">Yes (infection, trauma, etc.)</option>
                  <option value="no">No clear trigger</option>
                </select>
              </div>
            </div>

            <button onClick={calculateStormScore} className="btn-primary">
              Calculate Risk
            </button>

            {stormScore && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-900 dark:text-red-100 font-semibold">{stormScore}</p>
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Management Algorithm (Educational - Conceptual Only)
            </h2>

            <div className="space-y-3">
              <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4">
                <h3 className="font-semibold text-red-900 dark:text-red-100 mb-1">
                  Step 1: Beta-Blockade (First!)
                </h3>
                <p className="text-sm text-red-800 dark:text-red-200">
                  Propranolol preferred (blocks T4→T3 conversion). Controls sympathetic symptoms.
                  Give BEFORE antithyroid drugs when possible.
                </p>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 border-l-4 border-orange-500 p-4">
                <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-1">
                  Step 2: Thionamides (Block Synthesis)
                </h3>
                <p className="text-sm text-orange-800 dark:text-orange-200">
                  PTU or methimazole. PTU also blocks peripheral T4→T3 conversion.
                  High-dose loading typically used in storm.
                </p>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 p-4">
                <h3 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                  Step 3: Iodine (Block Release) - WAIT 1 HOUR!
                </h3>
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  Give at least 1 hour AFTER thionamides. If given first, provides substrate for more
                  hormone synthesis. Saturated solution of potassium iodide (SSKI) or Lugol's solution.
                </p>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-4">
                <h3 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                  Step 4: Steroids (Supportive)
                </h3>
                <p className="text-sm text-green-800 dark:text-green-200">
                  Hydrocortisone or dexamethasone. Blocks T4→T3 conversion, treats possible relative
                  adrenal insufficiency, anti-inflammatory.
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                  Step 5: Supportive Care
                </h3>
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Cooling, IV fluids, electrolyte repletion, treat precipitating cause.
                  Avoid aspirin (displaces thyroid hormone from binding proteins).
                </p>
              </div>
            </div>

            <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-4">
              <p className="text-sm text-yellow-900 dark:text-yellow-100">
                <strong>Critical Timing:</strong> The sequence matters! Beta-blocker first for immediate symptom control,
                thionamide to block synthesis, then iodine (after thionamide blocks new synthesis) to block release.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Myxedema Coma */}
      {activeTab === 'myxedema' && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Myxedema Coma
            </h2>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Clinical Triad
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-lg text-center">
                    <div className="text-3xl mb-2">🌡️</div>
                    <p className="font-semibold text-blue-900 dark:text-blue-100">Hypothermia</p>
                    <p className="text-sm text-blue-800 dark:text-blue-200">Usually {'<'} 35°C</p>
                  </div>
                  <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-lg text-center">
                    <div className="text-3xl mb-2">🧠</div>
                    <p className="font-semibold text-blue-900 dark:text-blue-100">AMS</p>
                    <p className="text-sm text-blue-800 dark:text-blue-200">Lethargy to coma</p>
                  </div>
                  <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-lg text-center">
                    <div className="text-3xl mb-2">💊</div>
                    <p className="font-semibold text-blue-900 dark:text-blue-100">Precipitant</p>
                    <p className="text-sm text-blue-800 dark:text-blue-200">Infection, cold, meds</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Clinical Features
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium text-gray-900 dark:text-white mb-1">Vital Signs</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Hypothermia ({'<'} 35°C)</li>
                      <li>• Bradycardia</li>
                      <li>• Hypotension</li>
                      <li>• Hypoventilation (CO₂ retention)</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium text-gray-900 dark:text-white mb-1">Neurologic</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Altered mental status</li>
                      <li>• Delayed reflexes</li>
                      <li>• Seizures</li>
                      <li>• Coma (late)</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium text-gray-900 dark:text-white mb-1">Other</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Dry, cool skin</li>
                      <li>• Periorbital/peripheral edema</li>
                      <li>• Macroglossia</li>
                      <li>• Thyroidectomy scar may be present</li>
                    </ul>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                    <p className="font-medium text-gray-900 dark:text-white mb-1">Labs</p>
                    <ul className="text-sm text-gray-700 dark:text-gray-300">
                      <li>• Hyponatremia (SIADH)</li>
                      <li>• Hypoglycemia</li>
                      <li>• Elevated CK</li>
                      <li>• Respiratory acidosis</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                  Precipitating Factors
                </h3>
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-blue-900 dark:text-blue-100">
                    <li>• Infection (pneumonia, UTI)</li>
                    <li>• Cold exposure</li>
                    <li>• Sedatives/anesthesia</li>
                    <li>• Amiodarone</li>
                    <li>• Lithium</li>
                    <li>• Stroke/trauma</li>
                    <li>• GI bleeding</li>
                    <li>• Medication non-compliance</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Management (Educational - Conceptual Only)
            </h2>

            <div className="space-y-3">
              <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4">
                <h3 className="font-semibold text-red-900 dark:text-red-100 mb-1">
                  1. ABCs + Supportive Care
                </h3>
                <p className="text-sm text-red-800 dark:text-red-200">
                  Airway protection (may need intubation for hypoventilation), passive rewarming,
                  IV fluids (cautious - risk of fluid overload), treat precipitating cause
                </p>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 border-l-4 border-orange-500 p-4">
                <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-1">
                  2. Thyroid Hormone Replacement
                </h3>
                <p className="text-sm text-orange-800 dark:text-orange-200 mb-2">
                  <strong>Controversy: T4 vs T3 vs both?</strong>
                </p>
                <ul className="text-sm text-orange-800 dark:text-orange-200 space-y-1">
                  <li>• <strong>IV Levothyroxine (T4):</strong> Loading dose, then daily. Slower onset but more physiologic.</li>
                  <li>• <strong>IV Liothyronine (T3):</strong> Faster acting. Some protocols use both T4 + T3.</li>
                  <li>• Start immediately - do not wait for lab confirmation</li>
                </ul>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 p-4">
                <h3 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                  3. Stress-Dose Steroids (CRITICAL!)
                </h3>
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  Give hydrocortisone BEFORE or with thyroid hormone. Rationale: Coexistent adrenal
                  insufficiency possible, and thyroid hormone increases cortisol metabolism. Giving T4/T3
                  without steroids could precipitate adrenal crisis.
                </p>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-4">
                <h3 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                  4. Treat Complications
                </h3>
                <ul className="text-sm text-green-800 dark:text-green-200 space-y-1">
                  <li>• Hyponatremia: Fluid restriction if SIADH</li>
                  <li>• Hypoglycemia: Dextrose</li>
                  <li>• Hypotension: Fluids, pressors if needed</li>
                  <li>• Hypoventilation: May need mechanical ventilation</li>
                </ul>
              </div>
            </div>

            <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="text-red-600 dark:text-red-400 mt-0.5" size={20} />
                <div>
                  <p className="font-semibold text-red-900 dark:text-red-100 mb-1">Critical Pearl</p>
                  <p className="text-sm text-red-800 dark:text-red-200">
                    ALWAYS give steroids before or with thyroid hormone replacement! Giving thyroid hormone
                    alone in a patient with coexistent adrenal insufficiency can precipitate adrenal crisis.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comparison */}
      {activeTab === 'comparison' && (
        <div className="card">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
            Thyroid Storm vs Myxedema Coma Comparison
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-300 dark:border-gray-600">
                  <th className="text-left p-3 font-semibold">Feature</th>
                  <th className="text-left p-3 font-semibold bg-red-50 dark:bg-red-900/20">Thyroid Storm</th>
                  <th className="text-left p-3 font-semibold bg-blue-50 dark:bg-blue-900/20">Myxedema Coma</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                <tr>
                  <td className="p-3 font-medium">Temperature</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">Fever ({'>'} 38.5°C)</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">Hypothermia ({'<'} 35°C)</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Heart Rate</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">Tachycardia ({'>'} 140)</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">Bradycardia</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Blood Pressure</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">Hypertension (early), hypotension (late)</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">Hypotension</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Mental Status</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">Agitation, confusion, psychosis</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">Lethargy → coma</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">GI</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">Diarrhea, nausea, vomiting</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">Constipation, ileus</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Skin</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">Warm, moist</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">Cool, dry, edematous</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Reflexes</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">Hyperreflexia</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">Delayed relaxation phase</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">TSH</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">Undetectable</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">Markedly elevated (primary)</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Free T4</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">Elevated</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">Low</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">Mortality</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">10-30%</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">30-60%</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">First Treatment</td>
                  <td className="p-3 bg-red-50/50 dark:bg-red-900/10">Beta-blocker</td>
                  <td className="p-3 bg-blue-50/50 dark:bg-blue-900/10">Steroids, then thyroid hormone</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
            <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
              Common Ground
            </h3>
            <ul className="text-sm text-purple-800 dark:text-purple-200 space-y-1">
              <li>• Both are clinical diagnoses requiring immediate treatment</li>
              <li>• Both often precipitated by infection or physiologic stress</li>
              <li>• Both have high mortality if untreated</li>
              <li>• Lab confirmation should not delay treatment</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

export default ThyroidEmergencies
