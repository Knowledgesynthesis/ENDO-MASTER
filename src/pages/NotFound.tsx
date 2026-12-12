import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { MODULES } from '../data/modules';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl py-8">
      <PageHeader eyebrow="404" title="Page not found" lead="That address does not exist. Pick a module or go back to the dashboard." />
      <ul className="grid gap-2 sm:grid-cols-2">
        {MODULES.map((m) => (
          <li key={m.id}>
            <Link to={m.path} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:border-brand-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
              {m.title} <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/" className="btn-primary mt-6">
        Dashboard
      </Link>
    </div>
  );
}
