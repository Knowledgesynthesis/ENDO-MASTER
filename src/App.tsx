import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { useThemeStore } from './store/themeStore'
import Navigation from './components/Navigation'
import Home from './pages/Home'
import DKAModule from './pages/DKAModule'
import ThyroidEmergencies from './pages/ThyroidEmergencies'
import AdrenalDisorders from './pages/AdrenalDisorders'
import CalciumDisorders from './pages/CalciumDisorders'
import CushingSyndrome from './pages/CushingSyndrome'
import ChronicThyroid from './pages/ChronicThyroid'
import LabInterpretation from './pages/LabInterpretation'
import Cases from './pages/Cases'
import Assessment from './pages/Assessment'
import Settings from './pages/Settings'

function App() {
  const { isDark, setTheme } = useThemeStore()

  useEffect(() => {
    // Initialize theme on mount
    setTheme(isDark)
  }, [])

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navigation />
        <main className="pb-20">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dka" element={<DKAModule />} />
            <Route path="/thyroid-emergencies" element={<ThyroidEmergencies />} />
            <Route path="/adrenal" element={<AdrenalDisorders />} />
            <Route path="/calcium" element={<CalciumDisorders />} />
            <Route path="/cushing" element={<CushingSyndrome />} />
            <Route path="/chronic-thyroid" element={<ChronicThyroid />} />
            <Route path="/labs" element={<LabInterpretation />} />
            <Route path="/cases" element={<Cases />} />
            <Route path="/assessment" element={<Assessment />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
