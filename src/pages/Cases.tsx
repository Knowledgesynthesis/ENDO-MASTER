import { Link, useSearchParams } from 'react-router';
import { ArrowRight, CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Badge, Segmented } from '../components/ui/primitives';
import { CASES } from '../data/cases';
import { MODULES, MODULE_BY_ID, type ModuleId } from '../data/modules';
import { useApp } from '../store/useApp';

export default function Cases() {
  const [params, setParams] = useSearchParams();
  const records = useApp((s) => s.cases);
  const raw = params.get('module');
  const filter = raw && MODULE_BY_ID[raw as ModuleId] ? (raw as ModuleId) : 'all';
  const withCases = MODULES.filter((m) => CASES.some((c) => c.module === m.id));
  const list = filter === 'all' ? CASES : CASES.filter((c) => c.module === filter);
  const done = CASES.filter((c) => records[c.id]);
  const pct = done.length ? Math.round((done.reduce((a, c) => a + records[c.id].score / Math.max(1, records[c.id].max), 0) / done.length) * 100) : null;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Practise"
        title="Clinical cases"
        lead="Each case unfolds over hours. Decide at every stage, watch the labs move, and get feedback on every option, right or wrong."
      >
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="font-semibold text-slate-900 dark:text-white">
            {done.length}/{CASES.length} completed
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300">{pct == null ? 'No cases finished yet' : `Average first-try score ${pct}%`}</div>
        </div>
      </PageHeader>

      <div className="mb-6 overflow-x-auto">
        <Segmented
          size="sm"
          label="Filter by module"
          value={filter}
          onChange={(v) => setParams(v === 'all' ? {} : { module: v }, { replace: true })}
          options={[{ value: 'all', label: 'All' }, ...withCases.map((m) => ({ value: m.id, label: m.short }))]}
        />
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {list.map((c) => {
          const rec = records[c.id];
          const mod = MODULE_BY_ID[c.module];
          return (
            <li key={c.id} className="card flex flex-col">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link to={mod.path} className="font-semibold text-brand-700 hover:underline dark:text-brand-400">
                  {mod.short}
                </Link>
                <Badge tone={c.level === 'advanced' ? 'warn' : 'info'}>{c.level === 'advanced' ? 'Advanced' : 'Core'}</Badge>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5" aria-hidden /> {c.stages.length} decisions
                </span>
              </div>
              <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{c.title}</h2>
              <p className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">{c.summary}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {rec ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" aria-hidden /> {rec.score}/{rec.max} on first try
                  </span>
                ) : (
                  <span className="text-sm text-slate-500 dark:text-slate-400">Not started</span>
                )}
                <Link to={`/cases/${c.id}`} className={rec ? 'btn-secondary' : 'btn-primary'}>
                  {rec ? (
                    <>
                      <RotateCcw className="h-4 w-4" aria-hidden /> Replay
                    </>
                  ) : (
                    <>
                      Start <ArrowRight className="h-4 w-4" aria-hidden />
                    </>
                  )}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
