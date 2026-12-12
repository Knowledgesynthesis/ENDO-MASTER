import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ExternalLink, Search } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Badge, Segmented, cx, type Tone } from '../components/ui/primitives';
import { CASES } from '../data/cases';
import { MODULES, MODULE_BY_ID, type ModuleId } from '../data/modules';
import { QUESTIONS } from '../data/questions';
import { REFERENCES, type RefType } from '../data/references';
import { TOOLS } from '../data/tools';

const TYPE_LABEL: Record<RefType, string> = {
  guideline: 'Guideline',
  consensus: 'Consensus',
  trial: 'Trial',
  study: 'Study',
  review: 'Review',
};

const TYPE_TONE: Record<RefType, Tone> = { guideline: 'ok', consensus: 'ok', trial: 'info', study: 'neutral', review: 'warn' };

const GROUPS: { title: string; types: RefType[] }[] = [
  { title: 'Guidelines and consensus statements', types: ['guideline', 'consensus'] },
  { title: 'Randomised trials', types: ['trial'] },
  { title: 'Studies and meta-analyses', types: ['study'] },
  { title: 'Reviews', types: ['review'] },
];

/** Which modules use each reference (module reading lists, questions, cases, calculators). */
function usage(): Record<string, ModuleId[]> {
  const map: Record<string, Set<ModuleId>> = {};
  const add = (id: string, m: ModuleId) => (map[id] ??= new Set()).add(m);
  MODULES.forEach((m) => m.refs.forEach((r) => add(r, m.id)));
  QUESTIONS.forEach((q) => q.refs.forEach((r) => add(r, q.module)));
  CASES.forEach((c) => c.refs.forEach((r) => add(r, c.module)));
  TOOLS.forEach((t) => t.refs.forEach((r) => add(r, t.module)));
  const order = new Map(MODULES.map((m, i) => [m.id, i]));
  return Object.fromEntries(Object.entries(map).map(([k, v]) => [k, [...v].sort((a, b) => order.get(a)! - order.get(b)!)]));
}

export default function References() {
  const used = useMemo(usage, []);
  // pushState navigation does not update :target, so highlight the linked entry from the hash.
  const target = decodeURIComponent(useLocation().hash.slice(1));
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'all' | RefType>('all');
  const [topic, setTopic] = useState<'all' | ModuleId>('all');

  const list = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return REFERENCES.filter((r) => (type === 'all' || r.type === type) && (topic === 'all' || used[r.id]?.includes(topic)) && words.every((w) => `${r.short} ${r.citation} ${r.year} ${r.pmid ?? ''}`.toLowerCase().includes(w))).sort(
      (a, b) => b.year - a.year || a.short.localeCompare(b.short),
    );
  }, [query, type, topic, used]);

  const recent = REFERENCES.filter((r) => r.year >= 2024).length;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Evidence"
        title="Evidence base"
        lead={`${REFERENCES.length} sources, ${recent} of them from 2024 onward. Every citation chip in the app lands here; every entry links to PubMed or the publisher.`}
      />

      <div className="card mb-8 space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input type="search" className="input !pl-9" placeholder="Search author, journal, year, PMID…" aria-label="Search references" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Segmented
          size="sm"
          label="Type"
          value={type}
          onChange={setType}
          options={[{ value: 'all' as const, label: 'All' }, ...(Object.keys(TYPE_LABEL) as RefType[]).map((t) => ({ value: t, label: `${TYPE_LABEL[t]} (${REFERENCES.filter((r) => r.type === t).length})` }))]}
        />
        <div>
          <label htmlFor="ref-topic" className="label">
            Topic
          </label>
          <select id="ref-topic" className="input max-w-xs" value={topic} onChange={(e) => setTopic(e.target.value as 'all' | ModuleId)}>
            <option value="all">All topics</option>
            {MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {list.length === 0 && <p className="text-sm text-slate-600 dark:text-slate-300">No reference matches these filters.</p>}

      <div className="space-y-10">
        {GROUPS.map((g) => {
          const refs = list.filter((r) => g.types.includes(r.type));
          if (!refs.length) return null;
          return (
            <section key={g.title} aria-labelledby={`g-${g.types[0]}`}>
              <h2 id={`g-${g.types[0]}`} className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
                {g.title} <span className="text-sm font-medium text-slate-500">({refs.length})</span>
              </h2>
              <ol className="space-y-3">
                {refs.map((r) => (
                  <li
                    key={r.id}
                    id={r.id}
                    className={cx(
                      'scroll-mt-24 rounded-2xl border bg-white p-4 transition-shadow dark:bg-slate-900',
                      r.id === target ? 'border-brand-500 ring-4 ring-brand-500/20' : 'border-slate-200 dark:border-slate-800',
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">{r.short}</span>
                      <Badge tone={TYPE_TONE[r.type]}>{TYPE_LABEL[r.type]}</Badge>
                      {r.year >= 2024 && <Badge tone="info">{r.year}</Badge>}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{r.citation}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                      {r.pmid && (
                        <a href={`https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline dark:text-brand-400">
                          PubMed {r.pmid} <ExternalLink className="h-3 w-3" aria-hidden />
                        </a>
                      )}
                      {r.doi && (
                        <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline dark:text-brand-400">
                          DOI <ExternalLink className="h-3 w-3" aria-hidden />
                        </a>
                      )}
                      {used[r.id] && (
                        <span className="inline-flex flex-wrap items-center gap-1 text-slate-500 dark:text-slate-400">
                          Used in
                          {used[r.id].map((m) => (
                            <Link key={m} to={MODULE_BY_ID[m].path} className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-800 dark:bg-slate-800 dark:text-slate-300">
                              {MODULE_BY_ID[m].short}
                            </Link>
                          ))}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
