import { Module } from '../types'

export const modules: Module[] = [
  {
    id: 'dka',
    title: 'DKA & HHS',
    description: 'Diabetic ketoacidosis and hyperosmolar hyperglycemic state - diagnostic criteria, pathophysiology, and management',
    icon: '💉',
    path: '/dka',
    color: 'bg-red-500'
  },
  {
    id: 'thyroid-emergencies',
    title: 'Thyroid Emergencies',
    description: 'Thyroid storm and myxedema coma - recognition and emergency management',
    icon: '⚡',
    path: '/thyroid-emergencies',
    color: 'bg-orange-500'
  },
  {
    id: 'adrenal',
    title: 'Adrenal Disorders',
    description: 'Adrenal insufficiency, Addison disease, and adrenal crisis management',
    icon: '🔥',
    path: '/adrenal',
    color: 'bg-yellow-500'
  },
  {
    id: 'calcium',
    title: 'Calcium Disorders',
    description: 'Hyperparathyroidism, hypercalcemia, and hypocalcemia management',
    icon: '🦴',
    path: '/calcium',
    color: 'bg-green-500'
  },
  {
    id: 'cushing',
    title: 'Cushing Syndrome',
    description: 'Diagnostic workup and ACTH-dependent vs independent differentiation',
    icon: '🎯',
    path: '/cushing',
    color: 'bg-blue-500'
  },
  {
    id: 'chronic-thyroid',
    title: 'Chronic Thyroid Disorders',
    description: 'Graves disease, Hashimoto thyroiditis, and medication management',
    icon: '🦋',
    path: '/chronic-thyroid',
    color: 'bg-indigo-500'
  },
  {
    id: 'labs',
    title: 'Lab Interpretation',
    description: 'Integrated laboratory interpretation and endocrine testing',
    icon: '🧪',
    path: '/labs',
    color: 'bg-purple-500'
  },
  {
    id: 'cases',
    title: 'Interactive Cases',
    description: 'Case-based learning with synthetic clinical scenarios',
    icon: '📋',
    path: '/cases',
    color: 'bg-pink-500'
  },
  {
    id: 'assessment',
    title: 'Assessment',
    description: 'Test your knowledge with clinical questions and scenarios',
    icon: '📝',
    path: '/assessment',
    color: 'bg-teal-500'
  }
]
