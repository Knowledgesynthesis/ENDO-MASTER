export interface Module {
  id: string
  title: string
  description: string
  icon: string
  path: string
  color: string
}

export interface Assessment {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
  category: string
}

export interface CaseStudy {
  id: string
  title: string
  presentation: string
  labs: Record<string, string>
  questions: {
    question: string
    options: string[]
    correctAnswer: number
    explanation: string
  }[]
}

export interface InteractiveTool {
  id: string
  title: string
  description: string
  inputs: {
    label: string
    type: string
    options?: string[]
  }[]
}
