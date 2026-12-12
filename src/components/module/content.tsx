import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Cite, cx, TONE_STYLES, type Tone } from '../ui/primitives';

/* Vertical timeline of actions. */
export interface StepItem {
  title: ReactNode;
  body: ReactNode;
  when?: ReactNode;
  tone?: Tone;
  refs?: string[];
}

export function Steps({ items }: { items: StepItem[] }) {
  return (
    <ol className="relative space-y-4 border-l-2 border-slate-200 pl-6 dark:border-slate-800">
      {items.map((s, i) => (
        <li key={i} className="relative">
          <span
            className={cx(
              'absolute top-0.5 -left-[2.15rem] flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white ring-4 ring-slate-50 dark:ring-slate-950',
              s.tone === 'danger' ? 'bg-rose-600' : s.tone === 'warn' ? 'bg-amber-500' : s.tone === 'ok' ? 'bg-emerald-600' : 'bg-brand-600',
            )}
          >
            {i + 1}
          </span>
          <div className="card !p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-semibold text-slate-900 dark:text-white">{s.title}</h4>
              {s.when && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{s.when}</span>}
            </div>
            <div className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{s.body}</div>
            {s.refs && (
              <div className="mt-2">
                <Cite ids={s.refs} />
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* Comparison table with optional self-test mode (cells hidden until tapped). */
export function CompareTable({ columns, rows, caption, quizzable = true }: { columns: string[]; rows: { label: string; cells: ReactNode[] }[]; caption?: ReactNode; quizzable?: boolean }) {
  const [quiz, setQuiz] = useState(false);
  const [shown, setShown] = useState<Record<string, boolean>>({});
  return (
    <div className="card !p-0 overflow-hidden">
      {(caption || quizzable) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">{caption}</div>
          {quizzable && (
            <button
              type="button"
              className="btn-ghost !px-2 !py-1 text-xs"
              onClick={() => {
                setQuiz((q) => !q);
                setShown({});
              }}
              aria-pressed={quiz}
            >
              {quiz ? <Eye className="h-3.5 w-3.5" aria-hidden /> : <EyeOff className="h-3.5 w-3.5" aria-hidden />}
              {quiz ? 'Show all' : 'Self-test: hide cells'}
            </button>
          )}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase dark:bg-slate-800/50 dark:text-slate-400">
            <tr>
              <th className="px-4 py-2 font-semibold" scope="col">
                <span className="sr-only">Feature</span>
              </th>
              {columns.map((c) => (
                <th key={c} className="px-4 py-2 font-semibold" scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r, ri) => (
              <tr key={`${ri}-${r.label}`} className="align-top">
                <th scope="row" className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-100">
                  {r.label}
                </th>
                {r.cells.map((cell, ci) => {
                  const key = `${ri}-${ci}`;
                  const hidden = quiz && !shown[key];
                  return (
                    <td key={ci} className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                      {hidden ? (
                        <button
                          type="button"
                          onClick={() => setShown((s) => ({ ...s, [key]: true }))}
                          className="w-full rounded-lg border border-dashed border-slate-300 px-2 py-1 text-xs text-slate-500 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700"
                        >
                          Reveal
                        </button>
                      ) : (
                        cell
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* Big-number tiles for thresholds worth memorising. */
export function KeyNumbers({ items }: { items: { value: ReactNode; label: ReactNode; tone?: Tone }[] }) {
  // Pick columns that fill whole rows: 4 and 8 as rows of four, 5 as one row on wide screens
  // (3 + 2 with the last widened below that), 3 as a single row.
  const n = items.length;
  const cols =
    n % 4 === 0
      ? 'grid-cols-2 sm:grid-cols-4'
      : n === 5
        ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 max-lg:[&>:last-child:nth-child(odd)]:col-span-2'
        : n === 3
          ? 'grid-cols-1 sm:grid-cols-3'
          : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';
  return (
    <div className={cx('grid gap-3', cols)}>
      {items.map((it, i) => (
        <div key={i} className={cx('rounded-xl border p-3', TONE_STYLES[it.tone ?? 'neutral'].box)}>
          <div className="text-xl font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white">{it.value}</div>
          <div className="mt-0.5 text-xs leading-snug text-slate-600 dark:text-slate-300">{it.label}</div>
        </div>
      ))}
    </div>
  );
}

/* Simple flow diagrams built from boxes and arrows (responsive: horizontal on wide screens). */
export function FlowNode({ title, sub, tone = 'neutral', className }: { title: ReactNode; sub?: ReactNode; tone?: Tone; className?: string }) {
  return (
    <div className={cx('rounded-xl border px-3 py-2 text-center', TONE_STYLES[tone].box, className)}>
      <div className={cx('text-sm font-semibold', TONE_STYLES[tone].text)}>{title}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{sub}</div>}
    </div>
  );
}

export function FlowArrow({ label, vertical = false }: { label?: ReactNode; vertical?: boolean }) {
  return (
    <div className={cx('flex shrink-0 items-center justify-center gap-1 text-slate-400', vertical ? 'flex-col py-1' : 'flex-col px-1 sm:flex-row')}>
      {vertical ? <ArrowDown className="h-5 w-5" aria-hidden /> : (
        <>
          <ArrowDown className="h-5 w-5 sm:hidden" aria-hidden />
          <ArrowRight className="hidden h-5 w-5 sm:block" aria-hidden />
        </>
      )}
      {label && <span className="text-[0.7rem] font-medium text-slate-500">{label}</span>}
    </div>
  );
}

export function FlowRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('flex flex-col items-stretch sm:flex-row sm:items-center', className)}>{children}</div>;
}

export function Prose({ children }: { children: ReactNode }) {
  return <div className="prose-body max-w-3xl">{children}</div>;
}

export function TwoCol({ children }: { children: ReactNode }) {
  return <div className="grid gap-5 xl:grid-cols-2">{children}</div>;
}
