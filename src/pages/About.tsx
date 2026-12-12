import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, Segmented, Stat } from '../components/ui/primitives';
import { CASES } from '../data/cases';
import { FLASHCARDS } from '../data/flashcards';
import { MODULES } from '../data/modules';
import { QUESTIONS } from '../data/questions';
import { REFERENCES } from '../data/references';
import { TOOLS } from '../data/tools';
import { useApp, type Theme } from '../store/useApp';

const LOOP = [
  { title: 'Work through a module', body: 'Move the sliders, run the simulators and mark each section understood. Every number links to its source.' },
  { title: 'Check yourself', body: 'Each module ends with questions that explain every wrong answer. Missed questions come back first.' },
  { title: 'Ten minutes of flashcards a day', body: 'Spaced repetition brings each fact back just before you would forget it.' },
  { title: 'Run the cases', body: 'Make decisions in order, under time, with the labs changing. This is where knowledge becomes judgement.' },
];

export default function About() {
  const theme = useApp((s) => s.theme);
  const setTheme = useApp((s) => s.setTheme);
  const sections = useApp((s) => s.sections);
  const quiz = useApp((s) => s.quiz);
  const cards = useApp((s) => s.cards);
  const cases = useApp((s) => s.cases);
  const resetProgress = useApp((s) => s.resetProgress);
  const importProgress = useApp((s) => s.importProgress);
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const totals = useMemo(
    () => ({
      sections: MODULES.reduce((a, m) => a + m.sections.length, 0),
      right: QUESTIONS.filter((q) => quiz[q.id]?.lastCorrect).length,
      mastered: FLASHCARDS.filter((c) => (cards[c.id]?.box ?? 0) >= 3).length,
      cases: CASES.filter((c) => cases[c.id]).length,
    }),
    [quiz, cards, cases],
  );

  const exportProgress = () => {
    const data = { app: 'endo-master', version: 1, exportedAt: new Date().toISOString(), sections, quiz, cards, cases };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `endo-master-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ ok: true, text: 'Progress file downloaded.' });
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const ok = importProgress(JSON.parse(await file.text()));
      setMessage(ok ? { ok: true, text: 'Progress restored.' } : { ok: false, text: 'That file is not an Endo Master progress file.' });
    } catch {
      setMessage({ ok: false, text: 'Could not read that file.' });
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        eyebrow="About"
        title="About and progress"
        lead={`Endocrinology from first principles to bedside decisions: ${MODULES.length} modules, ${TOOLS.length} calculators, ${CASES.length} cases, ${QUESTIONS.length} questions and ${FLASHCARDS.length} flashcards, built on ${REFERENCES.length} cited sources.`}
      />

      <Card title="How to master a topic">
        <ol className="grid gap-4 sm:grid-cols-2">
          {LOOP.map((s, i) => (
            <li key={s.title} className="flex gap-3">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
              <span>
                <span className="block font-semibold text-slate-900 dark:text-white">{s.title}</span>
                <span className="text-sm text-slate-600 dark:text-slate-300">{s.body}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          Module mastery = 30% sections marked understood + 45% questions currently answered right + 25% flashcards in box 3 or higher.
        </p>
      </Card>

      <Card title="How the content is kept honest">
        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <li>Every threshold, dose and statistic carries a citation chip that opens the source in the <Link to="/references" className="font-semibold text-brand-700 underline-offset-2 hover:underline dark:text-brand-400">evidence base</Link>. PMIDs and DOIs were checked against PubMed.</li>
          <li>Guidelines are the current versions as of 2026 (for example ADA Standards of Care 2026, the 2024 hyperglycaemic-crises consensus, ATA 2026 thyroid-in-pregnancy, Endocrine Society 2025 primary aldosteronism).</li>
          <li>Where guidelines disagree or newer data challenge them, both are shown with the evidence.</li>
          <li>Calculators are unit-tested, with property-based tests (thousands of random inputs) for the DKA, sodium, thyroid and unit-conversion maths.</li>
        </ul>
        <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">For learning and quick reference. Check doses and thresholds against local protocols before acting on them.</p>
      </Card>

      <Card title="Appearance">
        <Segmented<Theme>
          value={theme}
          onChange={setTheme}
          options={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
            { value: 'system', label: 'Match system' },
          ]}
        />
      </Card>

      <Card title="Your progress">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Sections" value={`${Object.keys(sections).length}/${totals.sections}`} />
          <Stat label="Questions right" value={`${totals.right}/${QUESTIONS.length}`} />
          <Stat label="Cards mastered" value={`${totals.mastered}/${FLASHCARDS.length}`} />
          <Stat label="Cases done" value={`${totals.cases}/${CASES.length}`} />
        </div>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Progress is stored only in this browser. Export it to move it to another device or keep a backup.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn-secondary" onClick={exportProgress}>
            <Download className="h-4 w-4" aria-hidden /> Export
          </button>
          <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" aria-hidden /> Import
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Import progress file" onChange={(e) => onImport(e.target.files?.[0])} />
          {confirmReset ? (
            <span className="inline-flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-rose-700 dark:text-rose-300">Erase all progress?</span>
              <button
                type="button"
                className="btn rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setMessage({ ok: true, text: 'Progress reset.' });
                }}
              >
                Yes, erase
              </button>
              <button type="button" className="btn-ghost text-sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </span>
          ) : (
            <button type="button" className="btn-ghost text-rose-700 dark:text-rose-300" onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-4 w-4" aria-hidden /> Reset
            </button>
          )}
        </div>
        {message && (
          <p role="status" className={message.ok ? 'mt-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300' : 'mt-3 text-sm font-semibold text-rose-700 dark:text-rose-300'}>
            {message.text}
          </p>
        )}
      </Card>

      <Card title="Offline">
        <p className="text-sm text-slate-700 dark:text-slate-300">After the first visit the whole app, every module and calculator included, works without a connection. Add it to your home screen to use it like an app.</p>
      </Card>
    </div>
  );
}
