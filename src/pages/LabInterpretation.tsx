const LabInterpretation = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Laboratory Interpretation</h1>

      <div className="space-y-6">
        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">Endocrine Lab Values Quick Reference</h2>
          <p className="mb-6 text-gray-600 dark:text-gray-400">
            Common endocrine lab values and their clinical significance
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sodium Disorders */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-3">Sodium Disorders</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <p className="font-medium">Hyponatremia (Na {'<'} 135)</p>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>• SIADH (urine osm {'>'} 100, urine Na {'>'} 20)</li>
                    <li>• Adrenal insufficiency</li>
                    <li>• Hypothyroidism</li>
                    <li>• Diuretics</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium">Hypernatremia (Na {'>'} 145)</p>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>• Diabetes insipidus (central or nephrogenic)</li>
                    <li>• Dehydration</li>
                    <li>• HHS</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Potassium Disorders */}
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-3">Potassium Disorders</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <p className="font-medium">Hypokalemia (K {'<'} 3.5)</p>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>• DKA treatment (insulin drives K+ into cells)</li>
                    <li>• Primary hyperaldosteronism</li>
                    <li>• Cushing syndrome</li>
                    <li>• Diuretics</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium">Hyperkalemia (K {'>'} 5.0)</p>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>• Adrenal insufficiency (Addison)</li>
                    <li>• Hypoaldosteronism</li>
                    <li>• DKA (before treatment)</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Glucose */}
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-3">Glucose Abnormalities</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <p className="font-medium">Hyperglycemia</p>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>• DKA, HHS</li>
                    <li>• Cushing syndrome</li>
                    <li>• Pheochromocytoma</li>
                    <li>• Glucagonoma</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium">Hypoglycemia</p>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>• Insulinoma</li>
                    <li>• Adrenal insufficiency</li>
                    <li>• Growth hormone deficiency</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Calcium */}
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-3">Calcium Abnormalities</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <p className="font-medium">Hypercalcemia (Ca {'>'} 10.5)</p>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>• Primary hyperparathyroidism (outpatient)</li>
                    <li>• Malignancy (inpatient)</li>
                    <li>• Vitamin D toxicity</li>
                    <li>• Granulomatous disease</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium">Hypocalcemia (Ca {'<'} 8.5)</p>
                  <ul className="ml-4 mt-1 space-y-1">
                    <li>• Hypoparathyroidism</li>
                    <li>• Vitamin D deficiency</li>
                    <li>• CKD</li>
                    <li>• Hypomagnesemia</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Anion Gap */}
        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">Anion Gap & Acid-Base</h2>

          <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4 mb-4">
            <h3 className="font-semibold mb-2">Anion Gap = Na - (Cl + HCO3)</h3>
            <p className="text-sm">Normal: 8-12 mEq/L</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">High Anion Gap Metabolic Acidosis (MUDPILES)</h4>
              <ul className="text-sm space-y-1">
                <li>• <strong>M</strong>ethanol</li>
                <li>• <strong>U</strong>remia</li>
                <li>• <strong>D</strong>KA</li>
                <li>• <strong>P</strong>ropylene glycol, <strong>P</strong>araldehyde</li>
                <li>• <strong>I</strong>ron, <strong>I</strong>soniazid</li>
                <li>• <strong>L</strong>actic acidosis</li>
                <li>• <strong>E</strong>thylene glycol</li>
                <li>• <strong>S</strong>alicylates</li>
              </ul>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Normal Anion Gap Acidosis</h4>
              <ul className="text-sm space-y-1">
                <li>• Diarrhea (bicarb loss)</li>
                <li>• RTA (renal tubular acidosis)</li>
                <li>• Saline administration</li>
                <li>• Ureteral diversions</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Osmolality */}
        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">Serum Osmolality</h2>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
            <h3 className="font-semibold mb-2">Calculated Osmolality</h3>
            <p className="text-sm font-mono">2 × Na + (Glucose/18) + (BUN/2.8)</p>
            <p className="text-sm mt-2">Normal: 285-295 mOsm/kg</p>
          </div>

          <div className="space-y-3">
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">High Osmolality</h4>
              <ul className="text-sm space-y-1">
                <li>• HHS (typically {'>'} 320 mOsm/kg)</li>
                <li>• Hypernatremia</li>
                <li>• Hyperglycemia</li>
                <li>• Uremia</li>
              </ul>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Osmolar Gap</h4>
              <p className="text-sm mb-2">Measured osm - Calculated osm (normal {'<'} 10)</p>
              <p className="text-sm">Elevated in: Methanol, ethylene glycol, isopropyl alcohol</p>
            </div>
          </div>
        </div>

        {/* Hormone Axes */}
        <div className="card">
          <h2 className="text-2xl font-semibold mb-4">Hormone Axis Patterns</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-gray-100 dark:bg-gray-800">
                <tr>
                  <th className="p-3 text-left border">Condition</th>
                  <th className="p-3 text-left border">Primary Hormone</th>
                  <th className="p-3 text-left border">Regulatory Hormone</th>
                  <th className="p-3 text-left border">Pattern</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="p-3 border">Primary Hypothyroidism</td>
                  <td className="p-3 border">T4 ↓</td>
                  <td className="p-3 border">TSH ↑</td>
                  <td className="p-3 border">Loss of negative feedback</td>
                </tr>
                <tr>
                  <td className="p-3 border">Primary Hyperthyroidism</td>
                  <td className="p-3 border">T4 ↑</td>
                  <td className="p-3 border">TSH ↓</td>
                  <td className="p-3 border">Negative feedback intact</td>
                </tr>
                <tr>
                  <td className="p-3 border">Primary Adrenal Insufficiency</td>
                  <td className="p-3 border">Cortisol ↓</td>
                  <td className="p-3 border">ACTH ↑</td>
                  <td className="p-3 border">Loss of negative feedback</td>
                </tr>
                <tr>
                  <td className="p-3 border">Cushing Disease (pituitary)</td>
                  <td className="p-3 border">Cortisol ↑</td>
                  <td className="p-3 border">ACTH ↑</td>
                  <td className="p-3 border">Autonomous ACTH production</td>
                </tr>
                <tr>
                  <td className="p-3 border">Primary Hyperparathyroidism</td>
                  <td className="p-3 border">Ca ↑</td>
                  <td className="p-3 border">PTH ↑</td>
                  <td className="p-3 border">Autonomous PTH production</td>
                </tr>
                <tr>
                  <td className="p-3 border">Secondary Hyperparathyroidism</td>
                  <td className="p-3 border">Ca ↓ or normal</td>
                  <td className="p-3 border">PTH ↑</td>
                  <td className="p-3 border">Appropriate response to low Ca</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LabInterpretation
