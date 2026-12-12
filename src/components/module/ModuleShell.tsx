import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock, Layers, ListChecks } from 'lucide-react';
import { MODULES, MODULE_BY_ID, type ModuleId } from '../../data/modules';
import { QUESTIONS } from '../../data/questions';
import { FLASHCARDS } from '../../data/flashcards';
import { moduleMastery } from '../../lib/mastery';
import { sectionKey, useApp } from '../../store/useApp';
import { Cite, ProgressRing, cx } from '../ui/primitives';
import { ModuleQuiz } from './ModuleQuiz';

const ModuleContext = createContext<ModuleId | null>(null);

export function useModuleMastery(moduleId: ModuleId) {
  const sections = useApp((s) => s.sections);
  const quiz = useApp((s) => s.quiz);
  const cards = useApp((s) => s.cards);
  return useMemo(() => moduleMastery(moduleId, { sections, quiz, cards }, QUESTIONS, FLASHCARDS), [moduleId, sections, quiz, cards]);
}

export function ModuleShell({ id, children }: { id: ModuleId; children: ReactNode }) {
  const mod = MODULE_BY_ID[id];
  const mastery = useModuleMastery(id);
  const done = useApp((s) => s.sections);
  const [active, setActive] = useState<string>(mod.sections[0]?.id ?? '');

  useEffect(() => {
    document.title = `${mod.title} · Endo Master`;
  }, [mod.title]);

  useEffect(() => {
    const ids = [...mod.sections.map((s) => s.id), 'check'];
    const els = ids.map((sid) => document.getElementById(sid)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-80px 0px -60% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [mod.sections]);

  const idx = MODULES.findIndex((m) => m.id === id);
  const prev = MODULES[idx - 1];
  const next = MODULES[idx + 1];

  return (
    <ModuleContext.Provider value={id}>
      <article className="mx-auto max-w-6xl">
        <header className="mb-8">
          <div className="text-xs font-semibold tracking-wider text-brand-700 uppercase dark:text-brand-400">{mod.group}</div>
          <div className="mt-1 flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">{mod.title}</h1>
              <p className="mt-2 text-base text-slate-600 dark:text-slate-300">{mod.blurb}</p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
              <ProgressRing value={mastery.overall} size={52} label={`Module mastery ${Math.round(mastery.overall * 100)}%`} />
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <div className="font-semibold text-slate-900 dark:text-white">Mastery</div>
                <div>
                  {mastery.sectionsDone}/{mastery.sectionsTotal} sections · {mastery.questionsCorrect}/{mastery.questionsTotal} questions
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden /> ~{mod.minutes} min
            </span>
            <span className="inline-flex items-center gap-1">
              <ListChecks className="h-3.5 w-3.5" aria-hidden />
              <Link to={`/quiz?module=${id}`} className="underline-offset-2 hover:underline">
                Module quiz
              </Link>
            </span>
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3.5 w-3.5" aria-hidden />
              <Link to={`/flashcards?module=${id}`} className="underline-offset-2 hover:underline">
                Flashcards
              </Link>
            </span>
            <span className="inline-flex flex-wrap items-center gap-1">
              Built on <Cite ids={mod.refs} />
            </span>
          </div>
        </header>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_14rem]">
          <div className="min-w-0 space-y-14">
            {children}
            <section id="check" className="scroll-mt-24">
              <h2 className="mb-4 text-xl font-bold text-slate-900 dark:text-white">Check yourself</h2>
              <ModuleQuiz moduleId={id} />
            </section>
            <nav className="flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-6 dark:border-slate-800" aria-label="Module navigation">
              {prev ? (
                <Link to={prev.path} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" aria-hidden /> {prev.short}
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link to={next.path} className="btn-primary">
                  Next: {next.short} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              ) : (
                <Link to="/cases" className="btn-primary">
                  Practise with cases <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
            </nav>
          </div>
          <aside className="hidden lg:block">
            <nav className="sticky top-20 text-sm" aria-label="On this page">
              <div className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">On this page</div>
              <ol className="space-y-1 border-l border-slate-200 dark:border-slate-800">
                {[...mod.sections, { id: 'check', title: 'Check yourself' }].map((s) => {
                  const isDone = !!done[sectionKey(id, s.id)];
                  return (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className={cx(
                          '-ml-px flex items-center gap-2 border-l-2 py-1 pr-2 pl-3 leading-snug transition-colors',
                          active === s.id ? 'border-brand-500 font-semibold text-brand-800 dark:text-brand-300' : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
                        )}
                      >
                        {s.id !== 'check' &&
                          (isDone ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-label="understood" /> : <Circle className="h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden />)}
                        <span>{s.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </aside>
        </div>
      </article>
    </ModuleContext.Provider>
  );
}

export function Section({ id, children, lead }: { id: string; children: ReactNode; lead?: ReactNode }) {
  const moduleId = useContext(ModuleContext);
  const mod = moduleId ? MODULE_BY_ID[moduleId] : null;
  const title = mod?.sections.find((s) => s.id === id)?.title ?? id;
  const done = useApp((s) => (moduleId ? !!s.sections[sectionKey(moduleId, id)] : false));
  const toggle = useApp((s) => s.toggleSection);
  const n = mod ? mod.sections.findIndex((s) => s.id === id) + 1 : 0;
  return (
    <section id={id} className="scroll-mt-24" data-section={id}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
          <span className="mr-2 text-brand-600 tabular-nums dark:text-brand-400">{String(n).padStart(2, '0')}</span>
          {title}
        </h2>
        {moduleId && (
          <button
            type="button"
            onClick={() => toggle(moduleId, id)}
            aria-pressed={done}
            className={cx(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
              done
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                : 'border-slate-300 text-slate-600 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:text-slate-300',
            )}
          >
            {done ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <Circle className="h-3.5 w-3.5" aria-hidden />}
            {done ? 'Understood' : 'Mark understood'}
          </button>
        )}
      </div>
      {lead && <p className="mb-5 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">{lead}</p>}
      <div className="space-y-5">{children}</div>
    </section>
  );
}
