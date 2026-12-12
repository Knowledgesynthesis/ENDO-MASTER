import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, Check, Flag, Play, RotateCcw, X } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { QuestionCard } from '../components/quiz/QuestionCard';
import { Cite, Segmented, cx } from '../components/ui/primitives';
import { MODULES, MODULE_BY_ID, type ModuleId } from '../data/modules';
import { QUESTIONS } from '../data/questions';
import type { Question } from '../data/types';
import { optionOrder } from '../lib/order';
import { useApp } from '../store/useApp';

type Mode = 'practice' | 'exam';
type Pool = 'all' | 'unmastered' | 'wrong';
type Length = '10' | '20' | 'all';

interface Answer {
  id: string;
  choice: number;
  correct: boolean;
}

const LETTERS = 'ABCDEFG';

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Setup({ onStart }: { onStart: (qs: Question[], mode: Mode) => void }) {
  const [params, setParams] = useSearchParams();
  const history = useApp((s) => s.quiz);
  const raw = params.get('module');
  const module: ModuleId | 'all' = raw && MODULE_BY_ID[raw as ModuleId] ? (raw as ModuleId) : 'all';
  const [pool, setPool] = useState<Pool>('all');
  const [mode, setMode] = useState<Mode>('practice');
  const [length, setLength] = useState<Length>('10');

  const inModule = module === 'all' ? QUESTIONS : QUESTIONS.filter((q) => q.module === module);
  const candidates = inModule.filter((q) => (pool === 'all' ? true : pool === 'unmastered' ? !history[q.id]?.lastCorrect : history[q.id] && !history[q.id].lastCorrect));
  const n = length === 'all' ? candidates.length : Math.min(Number(length), candidates.length);

  const start = () => {
    // Unseen and previously missed questions first, then the rest, each group shuffled.
    const weak = shuffle(candidates.filter((q) => !history[q.id]?.lastCorrect));
    const strong = shuffle(candidates.filter((q) => history[q.id]?.lastCorrect));
    onStart([...weak, ...strong].slice(0, n), mode);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Practise"
        title="Question bank"
        lead={`${QUESTIONS.length} clinical questions. Every one explains why the right answer is right, why the tempting wrong answers are wrong, and cites its source.`}
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="card space-y-5">
          <div>
            <div className="label">Topic</div>
            <div className="flex flex-wrap gap-1.5">
              {[{ id: 'all' as const, short: 'All topics' }, ...MODULES].map((m) => {
                const active = module === m.id;
                const count = m.id === 'all' ? QUESTIONS.length : QUESTIONS.filter((q) => q.module === m.id).length;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setParams(m.id === 'all' ? {} : { module: m.id }, { replace: true })}
                    className={cx(
                      'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                      active ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:text-slate-200',
                    )}
                  >
                    {m.short} <span className={cx('ml-0.5 font-normal', active ? 'text-white/80' : 'text-slate-500')}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <Segmented
            label="Questions"
            value={pool}
            onChange={setPool}
            options={[
              { value: 'all', label: 'All' },
              { value: 'unmastered', label: 'Not yet right' },
              { value: 'wrong', label: 'Got wrong last time' },
            ]}
          />
          <div className="flex flex-wrap gap-6">
            <Segmented
              label="Mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'practice', label: 'Practice: feedback each time' },
                { value: 'exam', label: 'Exam: feedback at the end' },
              ]}
            />
            <Segmented
              label="Length"
              value={length}
              onChange={setLength}
              options={[
                { value: '10', label: '10' },
                { value: '20', label: '20' },
                { value: 'all', label: 'All' },
              ]}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button type="button" className="btn-primary" onClick={start} disabled={n === 0}>
              <Play className="h-4 w-4" aria-hidden /> Start {n} question{n === 1 ? '' : 's'}
            </button>
            {n === 0 && <span className="text-sm text-slate-600 dark:text-slate-300">{pool === 'wrong' ? 'No questions answered wrong here. Nice.' : 'Nothing left to master here.'}</span>}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Keys: 1–{Math.max(...QUESTIONS.map((q) => q.options.length))} to answer, Enter for the next question.</p>
        </div>

        <aside className="card">
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Currently right</h2>
          <ul className="space-y-2.5 text-xs">
            {MODULES.map((m) => {
              const qs = QUESTIONS.filter((q) => q.module === m.id);
              const right = qs.filter((q) => history[q.id]?.lastCorrect).length;
              return (
                <li key={m.id}>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-700 dark:text-slate-300">{m.short}</span>
                    <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                      {right}/{qs.length}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-brand-500" style={{ width: `${qs.length ? (right / qs.length) * 100 : 0}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}

function Session({ questions, mode, onFinish, onQuit }: { questions: Question[]; mode: Mode; onFinish: (answers: Answer[]) => void; onQuit: (answers: Answer[]) => void }) {
  const record = useApp((s) => s.recordAnswer);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const q = questions[i];
  const answered = answers.length > i;
  const last = i + 1 >= questions.length;
  const right = answers.filter((a) => a.correct).length;

  const next = () => {
    if (!answered) return;
    if (last) onFinish(answers);
    else {
      setI((n) => n + 1);
      window.scrollTo({ top: 0 });
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== 'Enter' || !answered || (el && ['BUTTON', 'A', 'INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))) return;
      e.preventDefault();
      next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-3 text-sm">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {MODULE_BY_ID[q.module].short} · {mode === 'exam' ? 'Exam mode' : `${right}/${answers.length} right`}
        </span>
        <button type="button" className="btn-ghost !px-2 text-sm" onClick={() => onQuit(answers)}>
          <Flag className="h-4 w-4" aria-hidden /> End now
        </button>
      </div>
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answers.length} aria-label="Session progress">
        <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(answers.length / questions.length) * 100}%` }} />
      </div>
      <QuestionCard
        key={q.id}
        question={q}
        index={i}
        total={questions.length}
        keyboard
        revealOnAnswer={mode === 'practice'}
        onAnswer={(choice, correct) => {
          record(q.id, correct);
          setAnswers((a) => [...a, { id: q.id, choice, correct }]);
        }}
        footer={
          answered && (
            <button type="button" className="btn-primary" onClick={next}>
              {last ? 'See results' : 'Next question'} <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          )
        }
      />
    </div>
  );
}

function Results({ questions, answers, mode, onRetry, onNew }: { questions: Question[]; answers: Answer[]; mode: Mode; onRetry: (qs: Question[]) => void; onNew: () => void }) {
  const byId = useMemo(() => Object.fromEntries(questions.map((q) => [q.id, q])), [questions]);
  const right = answers.filter((a) => a.correct).length;
  const missed = answers.filter((a) => !a.correct).map((a) => byId[a.id]);
  const modules = MODULES.map((m) => {
    const as = answers.filter((a) => byId[a.id].module === m.id);
    return { m, n: as.length, right: as.filter((a) => a.correct).length };
  }).filter((x) => x.n > 0);
  const pct = answers.length ? Math.round((right / answers.length) * 100) : 0;

  useEffect(() => {
    document.title = 'Results · Endo Master';
  }, []);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader eyebrow={mode === 'exam' ? 'Exam results' : 'Session results'} title={`${right} of ${answers.length} right (${pct}%)`} lead={answers.length < questions.length ? `Stopped after ${answers.length} of ${questions.length} questions.` : undefined} />
      <div className="mb-6 flex flex-wrap gap-2">
        {missed.length > 0 && (
          <button type="button" className="btn-primary" onClick={() => onRetry(missed)}>
            <RotateCcw className="h-4 w-4" aria-hidden /> Retry the {missed.length} missed
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={onNew}>
          New session
        </button>
        <Link to="/flashcards" className="btn-secondary">
          Flashcards
        </Link>
      </div>

      {modules.length > 1 && (
        <div className="card mb-6">
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">By topic</h2>
          <ul className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {modules.map(({ m, n, right: r }) => (
              <li key={m.id} className="flex items-center justify-between gap-2">
                <Link to={m.path} className="text-slate-700 hover:underline dark:text-slate-300">
                  {m.short}
                </Link>
                <span className={cx('font-semibold tabular-nums', r === n ? 'text-emerald-700 dark:text-emerald-300' : r / n < 0.6 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-900 dark:text-white')}>
                  {r}/{n}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <h2 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">Review</h2>
      <ol className="space-y-3">
        {answers.map((a, k) => {
          const q = byId[a.id];
          const order = optionOrder(q.options.length, q.id);
          const letter = (i: number) => LETTERS[order.indexOf(i)];
          return (
            <li key={a.id} className={cx('rounded-2xl border p-4', a.correct ? 'border-emerald-200 dark:border-emerald-900' : 'border-rose-200 dark:border-rose-900')}>
              <details open={!a.correct}>
                <summary className="flex cursor-pointer items-start gap-2 text-sm font-medium text-slate-900 dark:text-white">
                  {a.correct ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-label="correct" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-label="wrong" />}
                  <span>
                    {k + 1}. {q.stem}
                  </span>
                </summary>
                <div className="mt-3 space-y-2 pl-6 text-sm text-slate-700 dark:text-slate-300">
                  {!a.correct && (
                    <p>
                      <span className="font-semibold text-rose-700 dark:text-rose-300">You chose {letter(a.choice)}:</span> {q.options[a.choice]}
                      {q.why?.[a.choice] && <span className="block text-slate-600 dark:text-slate-400">{q.why[a.choice]}</span>}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">Answer {letter(q.answer)}:</span> {q.options[q.answer]}
                  </p>
                  <p>{q.explanation}</p>
                  <Cite ids={q.refs} />
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

type Phase = { kind: 'setup' } | { kind: 'session'; questions: Question[]; mode: Mode; run: number } | { kind: 'results'; questions: Question[]; answers: Answer[]; mode: Mode };

export default function Quiz() {
  const [phase, setPhase] = useState<Phase>({ kind: 'setup' });
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (phase.kind === 'session') document.title = 'Question bank · Endo Master';
    window.scrollTo({ top: 0 });
  }, [phase.kind]);

  const start = (questions: Question[], mode: Mode) => {
    setRun((r) => r + 1);
    setPhase({ kind: 'session', questions, mode, run: run + 1 });
  };

  if (phase.kind === 'session') {
    const finish = (answers: Answer[]) => (answers.length ? setPhase({ kind: 'results', questions: phase.questions, answers, mode: phase.mode }) : setPhase({ kind: 'setup' }));
    return <Session key={phase.run} questions={phase.questions} mode={phase.mode} onFinish={finish} onQuit={finish} />;
  }
  if (phase.kind === 'results') {
    return <Results questions={phase.questions} answers={phase.answers} mode={phase.mode} onRetry={(qs) => start(shuffle(qs), phase.mode)} onNew={() => setPhase({ kind: 'setup' })} />;
  }
  return <Setup onStart={start} />;
}
