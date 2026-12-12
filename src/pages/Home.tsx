import { useEffect, useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Calculator, CheckCircle2, Clock, Layers, ListChecks, Sparkles, Stethoscope, Target } from 'lucide-react';
import { Cite, ProgressRing, cx } from '../components/ui/primitives';
import { CASES } from '../data/cases';
import { FLASHCARDS } from '../data/flashcards';
import { MODULE_GROUPS, MODULES, MODULE_BY_ID, type ModuleMeta } from '../data/modules';
import { QUESTIONS } from '../data/questions';
import { REFERENCES } from '../data/references';
import { TOOL_BY_ID, TOOLS, type ToolId } from '../data/tools';
import { moduleMastery, type Mastery } from '../lib/mastery';
import { buildQueue } from '../lib/srs';
import { useApp } from '../store/useApp';

const ACCENT: Record<ModuleMeta['accent'], string> = {
  rose: 'bg-rose-500',
  amber: 'bg-amber-500',
  teal: 'bg-teal-500',
  sky: 'bg-sky-500',
  violet: 'bg-violet-500',
  emerald: 'bg-emerald-500',
  indigo: 'bg-indigo-500',
  orange: 'bg-orange-500',
  cyan: 'bg-cyan-500',
  slate: 'bg-slate-500',
};

/** Practice-changing evidence, each tied to the section that teaches it. */
const CHANGES: { year: number; title: string; body: string; to: string; where: string; refs: string[] }[] = [
  {
    year: 2024,
    title: 'DKA no longer needs a glucose of 250',
    body: 'Glucose ≥ 200 mg/dL (11.1 mmol/L) or known diabetes satisfies the glucose criterion, and β-hydroxybutyrate ≥ 3.0 mmol/L is the preferred ketone test, so euglycaemic DKA is no longer missed by definition.',
    to: '/dka#diagnose',
    where: 'DKA & HHS',
    refs: ['dka2024'],
  },
  {
    year: 2025,
    title: 'Under-correcting hyponatraemia carries its own risk',
    body: 'In 16 cohorts (11,811 patients), faster correction was associated with lower in-hospital mortality and no significant rise in osmotic demyelination. Treat severe symptoms decisively and keep the ceilings.',
    to: '/pituitary#correction',
    where: 'Sodium & water',
    refs: ['ayus2025'],
  },
  {
    year: 2025,
    title: 'Hypernatraemia can be corrected faster in adults',
    body: 'Correction faster than 0.5 mmol/L/h was not linked to cerebral oedema, and was associated with lower mortality in severe hypernatraemia and when done in the first 24 h. The slow rule comes from children.',
    to: '/tools?tool=free-water',
    where: 'Free-water calculator',
    refs: ['kitisin2025', 'feigin2023'],
  },
  {
    year: 2025,
    title: 'Screen everyone with hypertension for primary aldosteronism',
    body: 'Measure aldosterone and renin on current treatment. A suppressed renin despite an ACE inhibitor, ARB or diuretic is a strong clue.',
    to: '/adrenal-masses#pa',
    where: 'Adrenal masses',
    refs: ['adler2025'],
  },
  {
    year: 2026,
    title: 'Thyroid in pregnancy: screen fewer, treat less',
    body: 'Targeted testing; no levothyroxine for euthyroid TPO-positive women, and none for mild subclinical hypothyroidism found after the first trimester.',
    to: '/thyroid#pregnancy',
    where: 'Thyroid',
    refs: ['ata2026preg', 'tablet2019'],
  },
  {
    year: 2024,
    title: 'Steroid withdrawal: taper first, test later',
    body: 'Courses under 3–4 weeks stop without tapering. Longer courses taper to a physiological dose before any test; a morning cortisol then decides.',
    to: '/adrenal#giai',
    where: 'Adrenal insufficiency',
    refs: ['giai2024'],
  },
  {
    year: 2023,
    title: 'Copeptin after saline beats copeptin after arginine',
    body: 'Head to head, hypertonic-saline-stimulated copeptin diagnosed AVP deficiency versus primary polydipsia with 95.6% accuracy, arginine-stimulated with 74.4%.',
    to: '/pituitary#polyuria',
    where: 'Polyuria',
    refs: ['refardt2023'],
  },
];

const BEDSIDE: ToolId[] = ['dka-diagnose', 'dka-potassium', 'sodium-planner', 'sodium-tracker', 'storm-score', 'iv-calcium', 'cosyntropin', 'steroid-taper', 'acid-base', 'hypo-panel'];

function status(m: Mastery) {
  if (m.overall >= 0.8) return { label: 'Mastered', cls: 'text-emerald-700 dark:text-emerald-300' };
  if (m.overall > 0) return { label: `${Math.round(m.overall * 100)}%`, cls: 'text-brand-700 dark:text-brand-300' };
  return { label: 'Not started', cls: 'text-slate-500 dark:text-slate-400' };
}

export default function Home() {
  const sections = useApp((s) => s.sections);
  const quiz = useApp((s) => s.quiz);
  const cards = useApp((s) => s.cards);
  const cases = useApp((s) => s.cases);
  const lastPath = useApp((s) => s.lastPath);

  useEffect(() => {
    document.title = 'Endo Master · Interactive endocrinology';
  }, []);

  const mastery = useMemo(() => Object.fromEntries(MODULES.map((m) => [m.id, moduleMastery(m.id, { sections, quiz, cards }, QUESTIONS, FLASHCARDS)])) as Record<string, Mastery>, [sections, quiz, cards]);
  const overall = MODULES.reduce((a, m) => a + mastery[m.id].overall, 0) / MODULES.length;
  const now = useMemo(() => Date.now(), []);
  const due = FLASHCARDS.filter((c) => cards[c.id] && cards[c.id].due <= now).length;
  const queue = buildQueue(FLASHCARDS, cards, now).length;
  const started = Object.keys(sections).length + Object.keys(quiz).length + Object.keys(cards).length > 0;

  const current = MODULES.find((m) => m.path === lastPath) ?? MODULES[0];
  const nextSection = current.sections.find((s) => !sections[`${current.id}:${s.id}`]);
  const active = MODULES.filter((m) => mastery[m.id].overall > 0);
  const weakest = active.length ? active.reduce((a, b) => (mastery[b.id].overall < mastery[a.id].overall ? b : a)) : null;
  const wrong = QUESTIONS.filter((q) => quiz[q.id] && !quiz[q.id].lastCorrect).length;

  return (
    <div className="mx-auto max-w-6xl space-y-14">
      {/* Hero */}
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <div className="text-xs font-semibold tracking-wider text-brand-700 uppercase dark:text-brand-400">Guidelines current to 2026 · {REFERENCES.length} cited sources</div>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Learn endocrinology by <span className="text-brand-600 dark:text-brand-400">working it out</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Drag a value and watch the physiology answer. Run a case hour by hour. Then lock it in with questions that explain every wrong answer and flashcards that come back just before you forget.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={nextSection && started ? `${current.path}#${nextSection.id}` : current.path} className="btn-primary !px-5 !py-2.5 text-base">
              {started ? `Continue: ${current.short}` : `Start with ${current.short}`} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link to="/tools" className="btn-secondary !px-5 !py-2.5 text-base">
              <Calculator className="h-4 w-4" aria-hidden /> {TOOLS.length} calculators
            </Link>
          </div>
        </div>
        <div className="card flex flex-col items-center gap-4 !p-6">
          <ProgressRing value={overall} size={128} stroke={10} label={`Overall mastery ${Math.round(overall * 100)}%`} />
          <div className="text-sm font-semibold text-slate-900 dark:text-white">Overall mastery</div>
          <dl className="grid w-full grid-cols-2 gap-2 text-center text-xs">
            {[
              { k: 'Sections', v: `${Object.keys(sections).length}/${MODULES.reduce((a, m) => a + m.sections.length, 0)}` },
              { k: 'Questions right', v: `${QUESTIONS.filter((q) => quiz[q.id]?.lastCorrect).length}/${QUESTIONS.length}` },
              { k: 'Cards mastered', v: `${FLASHCARDS.filter((c) => (cards[c.id]?.box ?? 0) >= 3).length}/${FLASHCARDS.length}` },
              { k: 'Cases', v: `${CASES.filter((c) => cases[c.id]).length}/${CASES.length}` },
            ].map((s) => (
              <div key={s.k} className="rounded-lg bg-slate-50 px-2 py-1.5 dark:bg-slate-800/60">
                <dd className="text-base font-bold tabular-nums text-slate-900 dark:text-white">{s.v}</dd>
                <dt className="text-slate-500 dark:text-slate-400">{s.k}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Today */}
      <section aria-labelledby="today" className="space-y-3">
        <h2 id="today" className="text-xl font-bold text-slate-900 dark:text-white">
          Today
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Link to={nextSection ? `${current.path}#${nextSection.id}` : `/quiz?module=${current.id}`} className="card group flex flex-col hover:border-brand-400">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <Target className="h-4 w-4 text-brand-600" aria-hidden /> {started ? 'Pick up where you left off' : 'Start here'}
            </span>
            <span className="mt-2 font-bold text-slate-900 dark:text-white">{current.title}</span>
            <span className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">{nextSection ? `Next: ${nextSection.title}` : 'All sections done. Test yourself on the module.'}</span>
            <span className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <span className="block h-full rounded-full bg-brand-500" style={{ width: `${Math.round(mastery[current.id].overall * 100)}%` }} />
            </span>
          </Link>
          <Link to="/flashcards" className="card group flex flex-col hover:border-brand-400">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <Layers className="h-4 w-4 text-brand-600" aria-hidden /> Flashcards
            </span>
            <span className="mt-2 font-bold text-slate-900 dark:text-white">{due > 0 ? `${due} card${due === 1 ? '' : 's'} due` : queue > 0 ? `${queue} cards ready` : 'All caught up'}</span>
            <span className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">{due > 0 ? 'Review them before they fade.' : 'Ten minutes a day keeps every threshold and dose fresh.'}</span>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-400">
              Study <ArrowRight className="h-4 w-4" aria-hidden />
            </span>
          </Link>
          <Link to={weakest ? `/quiz?module=${weakest.id}` : '/cases/dka-potassium'} className="card group flex flex-col hover:border-brand-400">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {weakest ? <ListChecks className="h-4 w-4 text-brand-600" aria-hidden /> : <Stethoscope className="h-4 w-4 text-brand-600" aria-hidden />} {weakest ? 'Weakest topic' : 'Try a case'}
            </span>
            <span className="mt-2 font-bold text-slate-900 dark:text-white">{weakest ? weakest.title : 'DKA with a potassium trap'}</span>
            <span className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">
              {weakest ? `${Math.round(mastery[weakest.id].overall * 100)}% mastered${wrong ? ` · ${wrong} question${wrong === 1 ? '' : 's'} to retry overall` : ''}.` : 'Four decisions, one lab value that changes the order of everything.'}
            </span>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-400">
              {weakest ? 'Practise it' : 'Start the case'} <ArrowRight className="h-4 w-4" aria-hidden />
            </span>
          </Link>
        </div>
      </section>

      {/* Learning path */}
      <section aria-labelledby="path" className="space-y-6">
        <div>
          <h2 id="path" className="text-xl font-bold text-slate-900 dark:text-white">
            The learning path
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Emergencies first: they are where mistakes cost most. Each module ends with a self-check.</p>
        </div>
        {MODULE_GROUPS.map((g) => (
          <div key={g}>
            <h3 className="mb-3 text-sm font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">{g}</h3>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {MODULES.filter((m) => m.group === g).map((m) => {
                const ms = mastery[m.id];
                const st = status(ms);
                const n = MODULES.indexOf(m) + 1;
                return (
                  <li key={m.id}>
                    <Link to={m.path} className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 pl-5 transition-colors hover:border-brand-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700">
                      <span className={cx('absolute inset-y-0 left-0 w-1.5', ACCENT[m.accent])} aria-hidden />
                      <span className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold">Module {n}</span>
                        <span className={cx('inline-flex items-center gap-1 font-semibold', st.cls)}>
                          {ms.overall >= 0.8 && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}
                          {st.label}
                        </span>
                      </span>
                      <span className="mt-1.5 text-base font-bold text-slate-900 group-hover:text-brand-800 dark:text-white dark:group-hover:text-brand-300">{m.title}</span>
                      <span className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">{m.blurb}</span>
                      <span className="mt-3 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden /> ~{m.minutes} min
                        </span>
                        <span>{m.sections.length} sections</span>
                        <span>{QUESTIONS.filter((q) => q.module === m.id).length} questions</span>
                      </span>
                      <span className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" aria-hidden>
                        <span className="block h-full rounded-full bg-brand-500 transition-all" style={{ width: `${Math.round(ms.overall * 100)}%` }} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      {/* What changed */}
      <section aria-labelledby="changed" className="space-y-4">
        <div>
          <h2 id="changed" className="inline-flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-brand-600" aria-hidden /> What changed recently
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Evidence that overturned older teaching, already built into the modules.</p>
        </div>
        <ol className="grid gap-4 md:grid-cols-2">
          {[...CHANGES].sort((a, b) => b.year - a.year).map((c) => (
            <li key={c.title} className="card flex flex-col">
              <span className="text-xs font-bold text-brand-700 dark:text-brand-400">{c.year}</span>
              <span className="mt-1 font-bold text-slate-900 dark:text-white">{c.title}</span>
              <span className="mt-1 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{c.body}</span>
              <span className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <Cite ids={c.refs} />
                <Link to={c.to} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline dark:text-brand-400">
                  {c.where} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Bedside */}
      <section aria-labelledby="bedside" className="space-y-3">
        <h2 id="bedside" className="inline-flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
          <Calculator className="h-5 w-5 text-brand-600" aria-hidden /> At the bedside
        </h2>
        <ul className="flex flex-wrap gap-2">
          {BEDSIDE.map((id) => {
            const t = TOOL_BY_ID[id];
            return (
              <li key={id}>
                <Link
                  to={`/tools?tool=${id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:border-brand-400 hover:text-brand-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:text-brand-300"
                >
                  {t.title}
                  <span className="text-xs text-slate-500 dark:text-slate-400">· {MODULE_BY_ID[t.module].short}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <Link to="/tools" className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-brand-700 hover:underline dark:text-brand-400">
              All {TOOLS.length} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
