import { Link } from 'react-router-dom'
import { modules } from '../data/modules'
import { ArrowRight } from 'lucide-react'

const Home = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Welcome to Endo Master
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          Master endocrine emergencies, chronic disorders, and hormonal physiology through
          interactive case-based learning
        </p>
      </div>

      {/* Info Banner */}
      <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-6 mb-8">
        <h2 className="text-lg font-semibold text-primary-900 dark:text-primary-100 mb-2">
          Clinical Education Platform
        </h2>
        <p className="text-primary-800 dark:text-primary-200">
          This app provides interactive endocrine reasoning training for medical students,
          residents, and practicing clinicians. All cases and labs are synthetic and for
          educational purposes only.
        </p>
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map((module) => (
          <Link
            key={module.id}
            to={module.path}
            className="card hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
          >
            <div className="flex items-start space-x-4">
              <div className={`${module.color} text-white text-3xl p-3 rounded-lg`}>
                {module.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {module.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  {module.description}
                </p>
                <div className="flex items-center text-primary-600 dark:text-primary-400 text-sm font-medium">
                  Learn more <ArrowRight size={16} className="ml-1" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Footer Info */}
      <div className="mt-12 text-center text-sm text-gray-500 dark:text-gray-500">
        <p>
          All content is for educational purposes only. This app does not provide medical
          advice.
        </p>
      </div>
    </div>
  )
}

export default Home
