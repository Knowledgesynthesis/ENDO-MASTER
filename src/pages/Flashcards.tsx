import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Eye, PartyPopper, Play, Shuffle } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { cx } from '../components/ui/primitives';
import { FLASHCARDS } from '../data/flashcards';
import { MODULES, MODULE_BY_ID, type ModuleId } from '../data/modules';
import type { Flashcard } from '../data/types';
import { buildQueue, humanInterval, review, type CardState, type Grade } from '../lib/srs';
import { useApp } from '../store/useApp';

const GRADES: { grade: Grade; label: string; key: string; cls: string }[] = [
  { grade: 'again', label: 'Again', key: '1', cls: 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200' },
  { grade: 'good', label: 'Good', key: '2', cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' },
  { grade: 'easy', label: 'Easy', key: '3', cls: 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200' },
];

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function BoxBar({ cards, states }: { cards: Flashcard[]; states: Record<string, CardState> }) {
  const counts = [0, 0, 0, 0, 0, 0]; // index 0 = unseen
  for (const c of cards) counts[states[c.id]?.box ?? 0]++;
  const labels = ['New', 'Box 1', 'Box 2', 'Box 3', 'Box 4', 'Box 5'];
  const colors = ['bg-slate-300 dark:bg-slate-700', 'bg-rose-400', 'bg-amber-400', 'bg-emerald-400', 'bg-emerald-500', 'bg-emerald-700'];
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" role="img" aria-label={labels.map((l, i) => `${l}: ${counts[i]}`).join(', ')}>
        {counts.map((n, i) => n > 0 && <div key={i} className={colors[i]} style={{ width: `${(n / cards.length) * 100}%` }} />)}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
        {labels.map((l, i) => (
          <span key={l} className="inline-flex items-center gap-1">
            <span className={cx('h-2 w-2 rounded-full', colors[i])} aria-hidden />
            {l} {counts[i]}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Box 3 and above counts as mastered. Intervals: box 1 → 1 day, 2 → 3 days, 3 → 7, 4 → 16, 5 → 35 days.</p>
    </div>
  );
}

function Study({ queue: initial, cram, onDone }: { queue: Flashcard[]; cram: boolean; onDone: (reviewed: number) => void }) {
  const states = useApp((s) => s.cards);
  const reviewCard = useApp((s) => s.reviewCard);
  const [queue, setQueue] = useState(initial);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const card = queue[0];
  const now = Date.now();

  const grade = (g: Grade) => {
    if (!card || !flipped) return;
    if (!cram) reviewCard(card.id, g);
    setReviewed((r) => r + 1);
    setFlipped(false);
    // "Again" keeps the card in this session: it comes back after the others.
    setQueue((q) => (g === 'again' ? [...q.slice(1), q[0]] : q.slice(1)));
  };

  useEffect(() => {
    if (!card) onDone(reviewed);
  }, [card, onDone, reviewed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || (el && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(el.tagName))) return;
      if (!flipped && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        setFlipped(true);
        return;
      }
      if (flipped) {
        const g = GRADES.find((x) => x.key === e.key);
        if (g) grade(g.grade);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!card) return null;
  const mod = MODULE_BY_ID[card.module];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
        <span>
          {queue.length} left{cram && ' · practice run, schedule unchanged'}
        </span>
        <button type="button" className="btn-ghost !px-2 text-sm" onClick={() => onDone(reviewed)}>
          Stop
        </button>
      </div>
      <div className="card min-h-64 animate-fade-up" key={`${card.id}-${reviewed}`}>
        <div className="text-xs font-semibold tracking-wider text-brand-700 uppercase dark:text-brand-400">{mod.short}</div>
        <p className="mt-3 text-xl leading-snug font-bold text-slate-900 dark:text-white">{card.front}</p>
        {flipped ? (
          <div className="animate-fade-up mt-5 border-t border-slate-200 pt-5 text-[0.98rem] leading-relaxed text-slate-800 dark:border-slate-800 dark:text-slate-100">
            {card.back.split(' · ').map((part, i) => (
              <p key={i} className="mt-1.5 first:mt-0">
                {part}
              </p>
            ))}
          </div>
        ) : (
          <button type="button" className="btn-primary mt-8" onClick={() => setFlipped(true)}>
            <Eye className="h-4 w-4" aria-hidden /> Show answer <kbd className="ml-1 hidden rounded border border-white/40 px-1 text-[0.65rem] sm:inline">Space</kbd>
          </button>
        )}
      </div>
      {flipped && (
        <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="How well did you know it?">
          {GRADES.map((g) => {
            const next = cram ? null : review(states[card.id], g.grade, now).due - now;
            return (
              <button key={g.grade} type="button" onClick={() => grade(g.grade)} className={cx('rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors', g.cls)}>
                {g.label}
                <span className="block text-xs font-normal opacity-80">
                  {next != null ? humanInterval(next) : g.grade === 'again' ? 'see again' : 'next'} · key {g.key}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

type Phase = { kind: 'home'; reviewed: number | null } | { kind: 'study'; queue: Flashcard[]; cram: boolean; run: number };

export default function Flashcards() {
  const [params, setParams] = useSearchParams();
  const states = useApp((s) => s.cards);
  const raw = params.get('module');
  const module: ModuleId | 'all' = raw && MODULE_BY_ID[raw as ModuleId] ? (raw as ModuleId) : 'all';
  const [phase, setPhase] = useState<Phase>({ kind: 'home', reviewed: null });
  const [run, setRun] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const deck = useMemo(() => (module === 'all' ? FLASHCARDS : FLASHCARDS.filter((c) => c.module === module)), [module]);
  const queue = useMemo(() => buildQueue(deck, states, now), [deck, states, now]);
  const due = deck.filter((c) => states[c.id] && states[c.id].due <= now).length;
  const fresh = deck.filter((c) => !states[c.id]).length;
  const mastered = deck.filter((c) => (states[c.id]?.box ?? 0) >= 3).length;
  const nextDue = deck.map((c) => states[c.id]?.due).filter((d): d is number => d != null && d > now).sort((a, b) => a - b)[0];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase.kind]);

  const begin = (q: Flashcard[], cram: boolean) => {
    setRun((r) => r + 1);
    setPhase({ kind: 'study', queue: q, cram, run: run + 1 });
  };

  if (phase.kind === 'study') {
    return (
      <Study
        key={phase.run}
        queue={phase.queue}
        cram={phase.cram}
        onDone={(reviewed) => {
          setNow(Date.now());
          setPhase({ kind: 'home', reviewed });
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Practise"
        title="Flashcards"
        lead="Spaced repetition. Cards you know come back after days or weeks; cards you miss come back in the same session. Ten minutes a day keeps every number fresh."
      />
      <div className="mb-6 flex flex-wrap gap-1.5">
        {[{ id: 'all' as const, short: 'All topics' }, ...MODULES].map((m) => {
          const active = module === m.id;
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
              {m.short}
            </button>
          );
        })}
      </div>

      {phase.reviewed != null && phase.reviewed > 0 && (
        <p className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          Reviewed {phase.reviewed} card{phase.reviewed === 1 ? '' : 's'}.
        </p>
      )}

      <div className="card space-y-5">
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { label: 'Due now', value: due },
            { label: 'New', value: fresh },
            { label: 'Mastered', value: `${mastered}/${deck.length}` },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-slate-50 px-2 py-3 dark:bg-slate-800/60">
              <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">{s.value}</div>
              <div className="text-xs text-slate-600 dark:text-slate-300">{s.label}</div>
            </div>
          ))}
        </div>
        <BoxBar cards={deck} states={states} />
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          {queue.length > 0 ? (
            <button type="button" className="btn-primary" onClick={() => begin(queue, false)}>
              <Play className="h-4 w-4" aria-hidden /> Study {queue.length} card{queue.length === 1 ? '' : 's'}
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <PartyPopper className="h-5 w-5" aria-hidden /> All caught up{nextDue ? ` — next card due in ${humanInterval(nextDue - now)}` : ''}.
            </span>
          )}
          <button type="button" className="btn-secondary" onClick={() => begin(shuffle(deck), true)}>
            <Shuffle className="h-4 w-4" aria-hidden /> Run through all {deck.length} (no scheduling)
          </button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Keys: Space to flip, then 1 Again · 2 Good · 3 Easy. New cards are added 15 at a time. Progress stays in this browser; back it up from{' '}
          <Link to="/about" className="underline underline-offset-2">
            About
          </Link>
          .
        </p>
      </div>

      {module === 'all' && (
        <div className="mt-8">
          <h2 className="mb-3 text-sm font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">By topic</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {MODULES.map((m) => {
              const cards = FLASHCARDS.filter((c) => c.module === m.id);
              const mm = cards.filter((c) => (states[c.id]?.box ?? 0) >= 3).length;
              const d = cards.filter((c) => states[c.id] && states[c.id].due <= now).length;
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => setParams({ module: m.id }, { replace: true })}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm hover:border-brand-400 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-100">{m.short}</span>
                    <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {d > 0 && <span className="mr-2 font-semibold text-amber-700 dark:text-amber-300">{d} due</span>}
                      {mm}/{cards.length} mastered
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
