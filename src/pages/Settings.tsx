import { Sun, Moon, Info, AlertTriangle } from 'lucide-react'
import { useThemeStore } from '../store/themeStore'

const Settings = () => {
  const { isDark, toggleTheme } = useThemeStore()

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>

      <div className="space-y-6">
        {/* Theme Settings */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Appearance</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Dark Mode</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Toggle between light and dark theme
              </p>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative inline-flex h-12 w-20 items-center rounded-full transition-colors ${
                isDark ? 'bg-primary-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-10 w-10 transform rounded-full bg-white shadow-lg transition-transform flex items-center justify-center ${
                  isDark ? 'translate-x-9' : 'translate-x-1'
                }`}
              >
                {isDark ? (
                  <Moon size={20} className="text-primary-600" />
                ) : (
                  <Sun size={20} className="text-yellow-500" />
                )}
              </span>
            </button>
          </div>
        </div>

        {/* About Section */}
        <div className="card">
          <div className="flex items-start space-x-3 mb-4">
            <Info className="text-primary-600 dark:text-primary-400 mt-1" size={24} />
            <div>
              <h2 className="text-xl font-semibold mb-2">About Endo Master</h2>
            </div>
          </div>

          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>
              <strong>Endo Master</strong> is an interactive educational platform designed to help medical students,
              residents, and practicing clinicians master endocrine emergencies, chronic disease management,
              and hormonal physiology.
            </p>

            <div>
              <h3 className="font-semibold mb-2">Features</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Interactive case-based learning with synthetic clinical scenarios</li>
                <li>Comprehensive coverage of high-yield endocrine topics</li>
                <li>Lab interpretation tools and calculators</li>
                <li>Assessment questions with detailed explanations</li>
                <li>Mobile-first responsive design</li>
                <li>Dark mode for comfortable learning</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Topics Covered</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Diabetic Ketoacidosis (DKA) & Hyperosmolar Hyperglycemic State (HHS)</li>
                <li>Thyroid Emergencies (Thyroid Storm & Myxedema Coma)</li>
                <li>Adrenal Disorders (Addison Disease & Adrenal Crisis)</li>
                <li>Calcium Disorders (Hyperparathyroidism & Hypocalcemia)</li>
                <li>Cushing Syndrome</li>
                <li>Chronic Thyroid Disorders (Graves & Hashimoto)</li>
                <li>Laboratory Interpretation</li>
              </ul>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h3 className="font-semibold mb-2 text-blue-900 dark:text-blue-100">
                Educational Philosophy
              </h3>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                This app uses guideline-informed conceptual frameworks based on recommendations from
                the American Diabetes Association (ADA), American Thyroid Association (ATA),
                American Association of Clinical Endocrinologists (AACE), and the Endocrine Society.
                All cases and labs are synthetic and designed for educational purposes.
              </p>
            </div>
          </div>
        </div>

        {/* Disclaimers */}
        <div className="card bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-300 dark:border-yellow-700">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="text-yellow-600 dark:text-yellow-400 mt-1 flex-shrink-0" size={24} />
            <div>
              <h2 className="text-xl font-semibold mb-3 text-yellow-900 dark:text-yellow-100">
                Important Disclaimers
              </h2>

              <div className="space-y-3 text-sm text-yellow-900 dark:text-yellow-100">
                <div className="bg-white/50 dark:bg-gray-900/50 rounded-lg p-3">
                  <h3 className="font-semibold mb-1">Educational Purposes Only</h3>
                  <p>
                    This application is designed solely for educational and training purposes. It is NOT
                    intended to provide medical advice, diagnosis, or treatment recommendations.
                  </p>
                </div>

                <div className="bg-white/50 dark:bg-gray-900/50 rounded-lg p-3">
                  <h3 className="font-semibold mb-1">Not a Substitute for Professional Medical Advice</h3>
                  <p>
                    The information provided in this app should not be used as a substitute for professional
                    medical judgment. Always seek the advice of qualified healthcare providers with any
                    questions regarding patient care or medical conditions.
                  </p>
                </div>

                <div className="bg-white/50 dark:bg-gray-900/50 rounded-lg p-3">
                  <h3 className="font-semibold mb-1">No Clinical Dosing Information</h3>
                  <p>
                    This app intentionally does not provide specific medication dosages. All treatment
                    algorithms are conceptual and educational. Always refer to current clinical guidelines,
                    institutional protocols, and pharmaceutical references for actual dosing.
                  </p>
                </div>

                <div className="bg-white/50 dark:bg-gray-900/50 rounded-lg p-3">
                  <h3 className="font-semibold mb-1">Synthetic Data</h3>
                  <p>
                    All cases, laboratory values, and patient scenarios are entirely synthetic and created
                    for educational purposes. Any resemblance to actual patients is purely coincidental.
                  </p>
                </div>

                <div className="bg-white/50 dark:bg-gray-900/50 rounded-lg p-3">
                  <h3 className="font-semibold mb-1">No Warranty</h3>
                  <p>
                    While we strive for accuracy, this app is provided "as is" without any warranty of any kind.
                    The creators and contributors are not liable for any errors, omissions, or consequences
                    arising from the use of this educational tool.
                  </p>
                </div>

                <div className="bg-white/50 dark:bg-gray-900/50 rounded-lg p-3">
                  <h3 className="font-semibold mb-1">Guidelines Change</h3>
                  <p>
                    Medical knowledge and clinical guidelines evolve continuously. Users should always
                    consult the most current evidence-based guidelines and local institutional protocols
                    for patient care decisions.
                  </p>
                </div>

                <div className="bg-white/50 dark:bg-gray-900/50 rounded-lg p-3">
                  <h3 className="font-semibold mb-1">Consult Healthcare Professionals</h3>
                  <p>
                    For any medical emergency or patient care situation, immediately consult with qualified
                    healthcare professionals. Never delay seeking medical advice because of something you
                    learned in this educational app.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Version Info */}
        <div className="card bg-gray-50 dark:bg-gray-800">
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            <p className="mb-1"><strong>Endo Master</strong></p>
            <p>Version 1.0.0</p>
            <p className="mt-2">Built for medical education</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
