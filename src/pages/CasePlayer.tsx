import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, CheckCircle2, RotateCcw, X, XCircle } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Badge, BulletList, Callout, Cite, cx } from '../components/ui/primitives';
import { TrendCharts } from '../components/viz/charts';
import { CASES, CASE_BY_ID } from '../data/cases';
import { MODULE_BY_ID } from '../data/modules';
import type { CaseDatum, ClinicalCase } from '../data/types';
import { optionOrder } from '../lib/order';
import { useApp } from '../store/useApp';

const LETTERS = 'ABCDEFG';

const FLAG: Record<NonNullable<CaseDatum['flag']>, { cls: string; icon: React.ReactNode; label: string }> = {
  high: { cls: 'text-amber-700 dark:text-amber-300', icon: <ArrowUp className="h-3.5 w-3.5" aria-hidden />, label: 'high' },
  low: { cls: 'text-sky-700 dark:text-sky-300', icon: <ArrowDown className="h-3.5 w-3.5" aria-hidden />, label: 'low' },
  critical: { cls: 'text-rose-700 dark:text-rose-300', icon: <AlertTriangle className="h-3.5 w-3.5" aria-hidden />, label: 'critical' },
};

const shortTime = (t: string) => t.split(' — ')[0];

function isField(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable);
}

/** Enter on a focused button or link already activates it; do not act twice. */
function isActivatable(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && ['BUTTON', 'A'].includes(el.tagName);
}

function Player({ c }: { c: ClinicalCase }) {
  const mod = MODULE_BY_ID[c.module];
  const recordCase = useApp((s) => s.recordCase);
  const [stage, setStage] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const [firstTry, setFirstTry] = useState<boolean[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  const finished = stage >= c.stages.length;
  const st = c.stages[Math.min(stage, c.stages.length - 1)];
  const correctIdx = st.options.findIndex((o) => o.correct);
  // Display position → original option index, stable per stage.
  const order = optionOrder(st.options.length, `${c.id}:${Math.min(stage, c.stages.length - 1)}`);
  const solved = picks.includes(correctIdx);
  const score = firstTry.filter(Boolean).length;

  const pick = (i: number) => {
    if (finished || solved || picks.includes(i) || i < 0 || i >= st.options.length) return;
    if (picks.length === 0) setFirstTry((f) => [...f, i === correctIdx]);
    setPicks((p) => [...p, i]);
  };

  const advance = () => {
    if (!solved) return;
    setPicks([]);
    setStage((s) => s + 1);
  };

  const restart = () => {
    setStage(0);
    setPicks([]);
    setFirstTry([]);
  };

  // Record once, when the last stage is solved and the summary appears.
  useEffect(() => {
    if (finished) recordCase(c.id, firstTry.filter(Boolean).length, c.stages.length);
  }, [finished]);

  useEffect(() => {
    const el = stageRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [stage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isField(e.target)) return;
      if (e.key === 'Enter') {
        if (solved && !isActivatable(e.target)) {
          e.preventDefault();
          advance();
        }
        return;
      }
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= order.length) pick(order[n - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const idx = CASES.findIndex((x) => x.id === c.id);
  const nextCase = CASES[(idx + 1) % CASES.length];
  const labels = c.stages.map((s) => shortTime(s.time));

  return (
    <div className="mx-auto max-w-6xl">
      <Link to="/cases" className="btn-ghost mb-3 !px-2 text-sm">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All cases
      </Link>
      <PageHeader eyebrow={`Case · ${mod.title}`} title={c.title} lead={c.summary}>
        <Badge tone={c.level === 'advanced' ? 'warn' : 'info'}>{c.level === 'advanced' ? 'Advanced' : 'Core'}</Badge>
      </PageHeader>

      <ol className="mb-6 flex flex-wrap gap-2" aria-label="Case timeline">
        {c.stages.map((s, i) => {
          const state = i < stage ? 'done' : i === stage ? 'current' : 'todo';
          return (
            <li
              key={i}
              aria-current={state === 'current' ? 'step' : undefined}
              className={cx(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
                state === 'done' && (firstTry[i] ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'),
                state === 'current' && 'border-brand-500 bg-brand-600 text-white',
                state === 'todo' && 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400',
              )}
            >
              {state === 'done' && (firstTry[i] ? <Check className="h-3.5 w-3.5" aria-label="right first time" /> : <RotateCcw className="h-3.5 w-3.5" aria-label="needed another try" />)}
              {shortTime(s.time)}
            </li>
          );
        })}
      </ol>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div ref={stageRef} className="min-w-0 scroll-mt-20">
          {!finished ? (
            <div className="card animate-fade-up" key={stage}>
              <div className="text-xs font-bold tracking-wider text-brand-700 uppercase dark:text-brand-400">
                Decision {stage + 1} of {c.stages.length} · {st.time}
              </div>
              <p className="mt-2 leading-relaxed text-slate-800 dark:text-slate-100">{st.narrative}</p>
              {st.data && st.data.length > 0 && (
                <dl className="mt-4 grid gap-2 sm:grid-cols-2">
                  {st.data.map((d) => {
                    const f = d.flag ? FLAG[d.flag] : null;
                    return (
                      <div key={d.label} className={cx('flex items-baseline justify-between gap-3 rounded-lg border px-3 py-2 text-sm', d.flag === 'critical' ? 'border-rose-200 bg-rose-50/60 dark:border-rose-900 dark:bg-rose-950/30' : 'border-slate-200 dark:border-slate-700')}>
                        <dt className="text-slate-600 dark:text-slate-300">{d.label}</dt>
                        <dd className={cx('inline-flex items-center gap-1 text-right font-semibold tabular-nums', f ? f.cls : 'text-slate-900 dark:text-white')}>
                          {d.value}
                          {f && (
                            <>
                              {f.icon}
                              <span className="sr-only">({f.label})</span>
                            </>
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
              <p className="mt-5 font-bold text-slate-900 dark:text-white">{st.question}</p>
              <ol className="mt-3 space-y-2">
                {order.map((i, pos) => {
                  const o = st.options[i];
                  const tried = picks.includes(i);
                  const show = tried || (solved && o.correct);
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => pick(i)}
                        disabled={solved || tried}
                        aria-pressed={tried}
                        className={cx(
                          'flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors',
                          !show && !solved && 'border-slate-200 hover:border-brand-400 hover:bg-brand-50 dark:border-slate-700 dark:hover:bg-slate-800',
                          !show && solved && 'border-slate-200 opacity-60 dark:border-slate-800',
                          show && o.correct && 'border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40',
                          show && !o.correct && 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40',
                        )}
                      >
                        <span
                          className={cx(
                            'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-bold',
                            show && o.correct ? 'bg-emerald-600 text-white' : show ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
                          )}
                        >
                          {show && o.correct ? <Check className="h-3.5 w-3.5" aria-hidden /> : show ? <X className="h-3.5 w-3.5" aria-hidden /> : LETTERS[pos]}
                        </span>
                        <span className="min-w-0">
                          <span className="text-slate-800 dark:text-slate-100">{o.text}</span>
                          {show && <span className="animate-fade-up mt-1.5 block text-[0.83rem] leading-relaxed text-slate-600 dark:text-slate-300">{o.feedback}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              {!solved && <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Pick an option (or press 1–{st.options.length}). Only your first choice counts toward the score.</p>}
              {solved && (
                <div className="mt-5 space-y-4">
                  {st.teaching && (
                    <Callout kind="pearl" title="Teaching point">
                      {st.teaching}
                    </Callout>
                  )}
                  <button type="button" className="btn-primary" onClick={advance}>
                    {stage + 1 < c.stages.length ? 'Next' : 'Finish case'} <ArrowRight className="h-4 w-4" aria-hidden />
                    <kbd className="ml-1 hidden rounded border border-white/40 px-1 text-[0.65rem] sm:inline">Enter</kbd>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="card animate-fade-up space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                <div className="text-4xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {score}/{c.stages.length}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-300">right on the first try</div>
              </div>
              <ol className="space-y-1.5 text-sm">
                {c.stages.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    {firstTry[i] ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-label="right first time" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-label="missed first time" />}
                    <span>
                      <span className="font-semibold">{shortTime(s.time)}:</span> {s.question}
                    </span>
                  </li>
                ))}
              </ol>
              <div>
                <h2 className="mb-2 text-base font-bold text-slate-900 dark:text-white">Take home</h2>
                <BulletList items={c.takeaways} />
              </div>
              <div className="text-sm">
                <span className="mr-2 font-semibold text-slate-700 dark:text-slate-200">Evidence:</span>
                <Cite ids={c.refs} />
              </div>
              <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button type="button" className="btn-secondary" onClick={restart}>
                  <RotateCcw className="h-4 w-4" aria-hidden /> Replay
                </button>
                <Link to={mod.path} className="btn-secondary">
                  Review {mod.short}
                </Link>
                {nextCase.id !== c.id && (
                  <Link to={`/cases/${nextCase.id}`} className="btn-primary">
                    Next case: {nextCase.title} <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          {c.trend && c.trend.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">Trends so far</h2>
              <TrendCharts series={c.trend} labels={labels} upTo={finished ? c.stages.length - 1 : stage} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1" />
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Shaded band: target or reference range.</p>
            </div>
          )}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="font-semibold text-slate-900 dark:text-white">Right first time</div>
            <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {score}
              <span className="text-base font-semibold text-slate-500"> / {firstTry.length || 0}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CasePlayer() {
  const { id } = useParams();
  const c = id ? CASE_BY_ID[id] : undefined;
  if (!c) {
    return (
      <div className="mx-auto max-w-xl py-12 text-center">
        <PageHeader title="Case not found" lead="That case does not exist or has been renamed." />
        <Link to="/cases" className="btn-primary">
          See all cases <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    );
  }
  return <Player key={c.id} c={c} />;
}
