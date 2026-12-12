import { useState } from 'react';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { BulletList, Cite, cx, TONE_STYLES, type Tone } from '../ui/primitives';

export interface TreeQuestion {
  kind: 'question';
  prompt: string;
  help?: string;
  options: { label: string; next: string }[];
}

export interface TreeResult {
  kind: 'result';
  title: string;
  tone: Tone;
  body: string;
  next?: string[];
}

export type TreeNode = TreeQuestion | TreeResult;

export interface Tree {
  id: string;
  title: string;
  root: string;
  nodes: Record<string, TreeNode>;
  refs?: string[];
}

/** Walk an algorithm one decision at a time; earlier answers stay visible and can be revised. */
export function DecisionTree({ tree }: { tree: Tree }) {
  const [path, setPath] = useState<{ node: string; choice: number }[]>([]);
  const last = path[path.length - 1];
  const currentId = last ? (tree.nodes[last.node] as TreeQuestion).options[last.choice].next : tree.root;
  const current = tree.nodes[currentId];

  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">{tree.title}</h3>
        {path.length > 0 && (
          <button type="button" className="btn-ghost !px-2 !py-1 text-xs" onClick={() => setPath([])}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Restart
          </button>
        )}
      </div>
      {path.length > 0 && (
        <ol className="mb-4 space-y-1.5">
          {path.map((step, i) => {
            const q = tree.nodes[step.node] as TreeQuestion;
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setPath(path.slice(0, i))}
                  className="flex w-full flex-wrap items-center gap-1.5 rounded-lg px-2 py-1 text-left text-xs text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  title="Change this answer"
                >
                  <span className="font-medium">{q.prompt}</span>
                  <ChevronRight className="h-3 w-3" aria-hidden />
                  <span className="rounded-md bg-brand-100 px-1.5 py-0.5 font-semibold text-brand-800 dark:bg-brand-900/60 dark:text-brand-200">{q.options[step.choice].label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <div key={currentId} className="animate-fade-up">
        {current.kind === 'question' ? (
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{current.prompt}</p>
            {current.help && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{current.help}</p>}
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {current.options.map((o, i) => (
                <button key={o.label} type="button" className="btn-secondary justify-start text-left" onClick={() => setPath([...path, { node: currentId, choice: i }])}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className={cx('rounded-xl border p-4', TONE_STYLES[current.tone].box)} role="status">
            <p className={cx('text-base font-bold', TONE_STYLES[current.tone].text)}>{current.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{current.body}</p>
            {current.next && current.next.length > 0 && (
              <div className="mt-3">
                <div className="mb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">Next</div>
                <BulletList items={current.next} />
              </div>
            )}
          </div>
        )}
      </div>
      {tree.refs && (
        <div className="mt-3">
          <Cite ids={tree.refs} />
        </div>
      )}
    </div>
  );
}

/** All node ids reachable from the root (used by integrity tests). */
export function reachable(tree: Tree): Set<string> {
  const seen = new Set<string>();
  const stack = [tree.root];
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const n = tree.nodes[id];
    if (n && n.kind === 'question') n.options.forEach((o) => stack.push(o.next));
  }
  return seen;
}
