import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { ModuleId } from '../../data/modules';
import { QUESTIONS } from '../../data/questions';
import { useApp } from '../../store/useApp';
import { QuestionCard } from '../quiz/QuestionCard';

/** Inline quick check: walks through the module's questions one at a time. */
export function ModuleQuiz({ moduleId, limit = 5 }: { moduleId: ModuleId; limit?: number }) {
  const all = useMemo(() => QUESTIONS.filter((q) => q.module === moduleId), [moduleId]);
  const record = useApp((s) => s.recordAnswer);
  // Snapshot the order when a round starts (so answering does not reshuffle mid-round); missed items first.
  const pick = () => {
    const history = useApp.getState().quiz;
    const pending = all.filter((q) => !history[q.id]?.lastCorrect);
    const rest = all.filter((q) => history[q.id]?.lastCorrect);
    return [...pending, ...rest].slice(0, limit);
  };
  const [ordered, setOrdered] = useState(pick);
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);

  if (!ordered.length) return <p className="text-sm text-slate-500">No questions for this module yet.</p>;

  if (i >= ordered.length) {
    return (
      <div className="card text-center">
        <p className="text-lg font-bold text-slate-900 dark:text-white">
          {score} / {ordered.length} correct
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Missed items are prioritised next time and in the full quiz.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setOrdered(pick());
              setI(0);
              setScore(0);
              setAnswered(false);
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> Again
          </button>
          <Link to={`/quiz?module=${moduleId}`} className="btn-primary">
            All {all.length} module questions <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  const q = ordered[i];
  return (
    <QuestionCard
      question={q}
      index={i}
      total={ordered.length}
      onAnswer={(_, correct) => {
        record(q.id, correct);
        setAnswered(true);
        if (correct) setScore((s) => s + 1);
      }}
      footer={
        answered && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setAnswered(false);
              setI((n) => n + 1);
            }}
          >
            {i + 1 < ordered.length ? 'Next question' : 'See score'} <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        )
      }
    />
  );
}
