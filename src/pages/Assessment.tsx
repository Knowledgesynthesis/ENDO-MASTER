import { useState } from 'react'
import { assessments } from '../data/assessments'
import { CheckCircle, XCircle } from 'lucide-react'

const Assessment = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  const filteredAssessments = filter === 'all'
    ? assessments
    : assessments.filter(a => a.category === filter)

  const currentQ = filteredAssessments[currentQuestion]

  const categories = ['all', ...Array.from(new Set(assessments.map(a => a.category)))]

  const handleAnswerSelect = (index: number) => {
    setSelectedAnswer(index)
    setShowExplanation(true)
  }

  const handleNext = () => {
    if (currentQuestion < filteredAssessments.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    }
  }

  const handleFilterChange = (newFilter: string) => {
    setFilter(newFilter)
    setCurrentQuestion(0)
    setSelectedAnswer(null)
    setShowExplanation(false)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Assessment</h1>

      <div className="mb-6">
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Test your knowledge with these clinical questions. No scores are tracked - use this for learning and self-assessment.
        </p>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => handleFilterChange(cat)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === cat
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {cat === 'all' ? 'All Questions' : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Question {currentQuestion + 1} of {filteredAssessments.length}
            </span>
            <div className="text-xs text-primary-600 dark:text-primary-400 mt-1">
              Category: {currentQ.category}
            </div>
          </div>
          <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-600 transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / filteredAssessments.length) * 100}%` }}
            />
          </div>
        </div>

        <h2 className="text-lg font-semibold mb-4">{currentQ.question}</h2>

        <div className="space-y-3 mb-6">
          {currentQ.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleAnswerSelect(idx)}
              disabled={selectedAnswer !== null}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                selectedAnswer === null
                  ? 'border-gray-300 dark:border-gray-600 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20'
                  : idx === currentQ.correctAnswer
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                  : selectedAnswer === idx
                  ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                  : 'border-gray-200 dark:border-gray-700 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex-1">{option}</span>
                {selectedAnswer !== null && idx === currentQ.correctAnswer && (
                  <CheckCircle className="text-green-600 dark:text-green-400 flex-shrink-0 ml-2" size={20} />
                )}
                {selectedAnswer === idx && idx !== currentQ.correctAnswer && (
                  <XCircle className="text-red-600 dark:text-red-400 flex-shrink-0 ml-2" size={20} />
                )}
              </div>
            </button>
          ))}
        </div>

        {showExplanation && (
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <h3 className="font-semibold mb-2 text-blue-900 dark:text-blue-100">
              {selectedAnswer === currentQ.correctAnswer ? '✓ Correct!' : '✗ Incorrect'}
            </h3>
            <p className="text-sm text-blue-800 dark:text-blue-200">{currentQ.explanation}</p>
          </div>
        )}

        <div className="flex justify-between gap-4">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={currentQuestion === filteredAssessments.length - 1}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next Question
          </button>
        </div>
      </div>

      <div className="mt-6 card bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700">
        <p className="text-sm text-yellow-900 dark:text-yellow-100">
          <strong>Note:</strong> This assessment is for educational purposes only. Your answers are not tracked or stored.
          Use this tool to test your understanding and identify areas for further study.
        </p>
      </div>
    </div>
  )
}

export default Assessment
