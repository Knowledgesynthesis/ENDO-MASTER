import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';

const Home = lazy(() => import('./pages/Home'));
const Dka = lazy(() => import('./pages/modules/Dka'));
const ThyroidEmergencies = lazy(() => import('./pages/modules/ThyroidEmergencies'));
const Thyroid = lazy(() => import('./pages/modules/Thyroid'));
const Adrenal = lazy(() => import('./pages/modules/Adrenal'));
const AdrenalMasses = lazy(() => import('./pages/modules/AdrenalMasses'));
const Cushing = lazy(() => import('./pages/modules/Cushing'));
const Calcium = lazy(() => import('./pages/modules/Calcium'));
const Pituitary = lazy(() => import('./pages/modules/Pituitary'));
const Hypoglycemia = lazy(() => import('./pages/modules/Hypoglycemia'));
const Labs = lazy(() => import('./pages/modules/Labs'));
const Tools = lazy(() => import('./pages/Tools'));
const Cases = lazy(() => import('./pages/Cases'));
const CasePlayer = lazy(() => import('./pages/CasePlayer'));
const Quiz = lazy(() => import('./pages/Quiz'));
const Flashcards = lazy(() => import('./pages/Flashcards'));
const References = lazy(() => import('./pages/References'));
const About = lazy(() => import('./pages/About'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="dka" element={<Dka />} />
        <Route path="thyroid-emergencies" element={<ThyroidEmergencies />} />
        <Route path="thyroid" element={<Thyroid />} />
        <Route path="adrenal" element={<Adrenal />} />
        <Route path="adrenal-masses" element={<AdrenalMasses />} />
        <Route path="cushing" element={<Cushing />} />
        <Route path="calcium" element={<Calcium />} />
        <Route path="pituitary" element={<Pituitary />} />
        <Route path="hypoglycemia" element={<Hypoglycemia />} />
        <Route path="labs" element={<Labs />} />
        <Route path="tools" element={<Tools />} />
        <Route path="cases" element={<Cases />} />
        <Route path="cases/:id" element={<CasePlayer />} />
        <Route path="quiz" element={<Quiz />} />
        <Route path="flashcards" element={<Flashcards />} />
        <Route path="references" element={<References />} />
        <Route path="about" element={<About />} />
        {/* Legacy routes from version 1 */}
        <Route path="assessment" element={<Navigate to="/quiz" replace />} />
        <Route path="settings" element={<Navigate to="/about" replace />} />
        <Route path="chronic-thyroid" element={<Navigate to="/thyroid" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
