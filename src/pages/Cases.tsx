import { useState } from 'react'
import { cases } from '../data/cases'
import { ChevronRight, CheckCircle, XCircle } from 'lucide-react'

const Cases = () => {
  const [selectedCase, setSelectedCase] = useState<number>(0)
  const [currentQuestion, setCurrentQuestion] = useState<number>(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)

  const currentCaseData = cases[selectedCase]
  const question = currentCaseData.questions[currentQuestion]

  const handleAnswerSelect = (index: number) => {
    setSelectedAnswer(index)
    setShowExplanation(true)
  }

  const handleNextQuestion = () => {
    if (currentQuestion < currentCaseData.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    } else if (selectedCase < cases.length - 1) {
      setSelectedCase(selectedCase + 1)
      setCurrentQuestion(0)
      setSelectedAnswer(null)
      setShowExplanation(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Interactive Clinical Cases</h1>

      {/* Case Selection */}
      <div className="mb-6 flex flex-wrap gap-2">
        {cases.map((c, idx) => (
          <button
            key={c.id}
            onClick={() => {
              setSelectedCase(idx)
              setCurrentQuestion(0)
              setSelectedAnswer(null)
              setShowExplanation(false)
            }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedCase === idx
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
          >
            {c.title.split(':')[0]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Case Presentation */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">{currentCaseData.title}</h2>

            <div className="mb-4">
              <h3 className="font-semibold mb-2">Presentation</h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
                {currentCaseData.presentation}
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Laboratory Results</h3>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {Object.entries(currentCaseData.labs).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="font-medium">{key}:</span>
                      <span>{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Question */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                Question {currentQuestion + 1} of {currentCaseData.questions.length}
              </h3>
              <div className="text-sm text-gray-500">
                {currentQuestion + 1}/{currentCaseData.questions.length}
              </div>
            </div>

            <p className="mb-4 font-medium">{question.question}</p>

            <div className="space-y-2">
              {question.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelect(idx)}
                  disabled={selectedAnswer !== null}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selectedAnswer === null
                      ? 'border-gray-300 dark:border-gray-600 hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20'
                      : idx === question.correctAnswer
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                      : selectedAnswer === idx
                      ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                      : 'border-gray-200 dark:border-gray-700 opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{option}</span>
                    {selectedAnswer !== null && idx === question.correctAnswer && (
                      <CheckCircle className="text-green-600 dark:text-green-400" size={20} />
                    )}
                    {selectedAnswer === idx && idx !== question.correctAnswer && (
                      <XCircle className="text-red-600 dark:text-red-400" size={20} />
                    )}
                  </div>
                </button>
              ))}
            </div>

            {showExplanation && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <h4 className="font-semibold mb-2">Explanation</h4>
                <p className="text-sm">{question.explanation}</p>
              </div>
            )}

            {showExplanation && (
              <button
                onClick={handleNextQuestion}
                className="mt-4 btn-primary w-full flex items-center justify-center"
              >
                {currentQuestion < currentCaseData.questions.length - 1
                  ? 'Next Question'
                  : selectedCase < cases.length - 1
                  ? 'Next Case'
                  : 'Complete'}
                <ChevronRight size={20} className="ml-2" />
              </button>
            )}
          </div>
        </div>

        {/* Progress Sidebar */}
        <div className="card h-fit">
          <h3 className="font-semibold mb-4">Progress</h3>
          <div className="space-y-2">
            {currentCaseData.questions.map((_, idx) => (
              <div
                key={idx}
                className={`p-2 rounded ${
                  idx === currentQuestion
                    ? 'bg-primary-100 dark:bg-primary-900/30 border border-primary-500'
                    : idx < currentQuestion
                    ? 'bg-green-50 dark:bg-green-900/20'
                    : 'bg-gray-50 dark:bg-gray-800'
                }`}
              >
                <div className="text-sm font-medium">Question {idx + 1}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Case {selectedCase + 1} of {cases.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cases
