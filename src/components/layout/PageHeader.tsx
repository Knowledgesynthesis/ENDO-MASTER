import { useEffect, type ReactNode } from 'react';

/** Standard header for non-module pages; also sets the document title. */
export function PageHeader({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: ReactNode; children?: ReactNode }) {
  useEffect(() => {
    document.title = `${title} · Endo Master`;
  }, [title]);
  return (
    <header className="mb-8">
      {eyebrow && <div className="text-xs font-semibold tracking-wider text-brand-700 uppercase dark:text-brand-400">{eyebrow}</div>}
      <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">{title}</h1>
          {lead && <p className="mt-2 text-base text-slate-600 dark:text-slate-300">{lead}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}
