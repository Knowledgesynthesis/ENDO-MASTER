import { useEffect, useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { Question } from '../../data/types';
import { optionOrder } from '../../lib/order';
import { Cite, cx } from '../ui/primitives';

const LETTERS = 'ABCDEFG';

export function QuestionCard({
  question,
  onAnswer,
  index,
  total,
  footer,
  revealOnAnswer = true,
  keyboard = false,
}: {
  question: Question;
  onAnswer?: (choice: number, correct: boolean) => void;
  index?: number;
  total?: number;
  footer?: React.ReactNode;
  revealOnAnswer?: boolean;
  /** Answer with number keys 1–n (enable only where a single question owns the page). */
  keyboard?: boolean;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  // Display position → original option index (stable per question).
  const order = useMemo(() => optionOrder(question.options.length, question.id), [question.id, question.options.length]);
  const letter = (original: number) => LETTERS[order.indexOf(original)];

  useEffect(() => setChoice(null), [question.id]);

  const answered = choice !== null;
  const reveal = answered && revealOnAnswer;

  const choose = (i: number) => {
    if (answered) return;
    setChoice(i);
    onAnswer?.(i, i === question.answer);
  };

  useEffect(() => {
    if (!keyboard) return;
    const onKey = (e: KeyboardEvent) => {
      if (answered || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const n = Number(e.key);
      if (n >= 1 && n <= question.options.length) choose(order[n - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="card animate-fade-up" data-testid="question-card">
      {index != null && total != null && (
        <div className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          Question {index + 1} of {total}
        </div>
      )}
      <p className="text-[0.98rem] leading-relaxed font-medium text-slate-900 dark:text-white">{question.stem}</p>
      <ol className="mt-4 space-y-2">
        {order.map((i, pos) => {
          const opt = question.options[i];
          const isCorrect = i === question.answer;
          const isChosen = i === choice;
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => choose(i)}
                disabled={answered}
                aria-pressed={isChosen}
                className={cx(
                  'flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors',
                  !reveal && !isChosen && 'border-slate-200 hover:border-brand-400 hover:bg-brand-50 dark:border-slate-700 dark:hover:bg-slate-800',
                  !reveal && isChosen && 'border-brand-500 bg-brand-50 dark:bg-slate-800',
                  reveal && isCorrect && 'border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40',
                  reveal && isChosen && !isCorrect && 'border-rose-400 bg-rose-50 dark:border-rose-700 dark:bg-rose-950/40',
                  reveal && !isChosen && !isCorrect && 'border-slate-200 opacity-70 dark:border-slate-800',
                )}
              >
                <span
                  className={cx(
                    'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-bold',
                    reveal && isCorrect ? 'bg-emerald-600 text-white' : reveal && isChosen ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
                  )}
                >
                  {reveal && isCorrect ? <Check className="h-3.5 w-3.5" /> : reveal && isChosen ? <X className="h-3.5 w-3.5" /> : LETTERS[pos]}
                </span>
                <span className="text-slate-800 dark:text-slate-100">{opt}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {reveal && (
        <div className="animate-fade-up mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
          <p className={cx('font-bold', choice === question.answer ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>
            {choice === question.answer ? 'Correct.' : `Not quite — the answer is ${letter(question.answer)}.`}
          </p>
          {choice !== null && choice !== question.answer && question.why?.[choice] && (
            <p>
              <span className="font-semibold">Why not {letter(choice)}:</span> {question.why[choice]}
            </p>
          )}
          <p>{question.explanation}</p>
          <Cite ids={question.refs} />
        </div>
      )}
      {footer && <div className="mt-4">{footer}</div>}
    </div>
  );
}
