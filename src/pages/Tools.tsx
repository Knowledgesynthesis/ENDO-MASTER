import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Cite, cx } from '../components/ui/primitives';
import { CosyntropinTool, IncidentalomaTool, RecoveryCortisolTool, SteroidTool } from '../components/tools/AdrenalTools';
import { AcuteHypocalcemiaTool, CaCrTool, CaPthMapTool, CorrectedCaTool, PhptTool } from '../components/tools/CalciumTools';
import { CrisisTool, PotassiumTool, ResolutionTool } from '../components/tools/DkaTools';
import { AcidBaseTool, HypoPanelTool, OsmolalityTool, UnitConverterTool } from '../components/tools/LabTools';
import { CorrectionTracker, FreeWaterTool, FurstTool, SodiumPlannerTool } from '../components/tools/SodiumTools';
import { Lt4Tool, MethimazoleStartTool, MyxoedemaDoseTool, StormScoreTool, TftMapTool, TiradsTool } from '../components/tools/ThyroidTools';
import { MODULES, MODULE_BY_ID } from '../data/modules';
import { TOOLS, TOOL_BY_ID, type ToolId, type ToolMeta } from '../data/tools';

const COMPONENTS: Record<ToolId, ComponentType> = {
  'dka-diagnose': CrisisTool,
  'dka-potassium': PotassiumTool,
  'dka-resolution': ResolutionTool,
  'storm-score': StormScoreTool,
  'myxoedema-dose': MyxoedemaDoseTool,
  'tft-map': TftMapTool,
  'lt4-dose': Lt4Tool,
  'methimazole-dose': MethimazoleStartTool,
  tirads: TiradsTool,
  cosyntropin: CosyntropinTool,
  'steroid-taper': SteroidTool,
  'hpa-recovery': RecoveryCortisolTool,
  incidentaloma: IncidentalomaTool,
  'ca-pth-map': CaPthMapTool,
  cacr: CaCrTool,
  'phpt-surgery': PhptTool,
  'iv-calcium': AcuteHypocalcemiaTool,
  'corrected-calcium': CorrectedCaTool,
  'sodium-planner': SodiumPlannerTool,
  'sodium-tracker': CorrectionTracker,
  furst: FurstTool,
  'free-water': FreeWaterTool,
  'hypo-panel': HypoPanelTool,
  'acid-base': AcidBaseTool,
  osmolality: OsmolalityTool,
  units: UnitConverterTool,
};

function sectionTitle(t: ToolMeta) {
  return MODULE_BY_ID[t.module].sections.find((s) => s.id === t.section)?.title ?? t.section;
}

function matches(t: ToolMeta, q: string) {
  if (!q) return true;
  const hay = `${t.title} ${t.answers} ${t.keywords} ${MODULE_BY_ID[t.module].title} ${sectionTitle(t)}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

/** Tools grouped in module order. */
function grouped(list: ToolMeta[]) {
  return MODULES.map((m) => ({ mod: m, tools: list.filter((t) => t.module === m.id) })).filter((g) => g.tools.length);
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
      <input
        type="search"
        className="input !pl-9"
        placeholder="Search: sodium, cortisol, anion gap…"
        aria-label="Search calculators"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function ToolIndex({ query, setQuery, missing }: { query: string; setQuery: (v: string) => void; missing: string | null }) {
  const list = useMemo(() => TOOLS.filter((t) => matches(t, query)), [query]);
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="Practise" title="Calculators" lead={`${TOOLS.length} bedside calculators and interpreters. Each one cites its source and links to the section that explains the reasoning.`} />
      {missing && (
        <p className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          No calculator called “{missing}”. Pick one below.
        </p>
      )}
      <div className="mb-6 max-w-md">
        <SearchBox value={query} onChange={setQuery} />
      </div>
      {list.length === 0 && <p className="text-sm text-slate-600 dark:text-slate-300">Nothing matches “{query}”.</p>}
      <div className="space-y-8">
        {grouped(list).map(({ mod, tools }) => (
          <section key={mod.id} aria-labelledby={`grp-${mod.id}`}>
            <h2 id={`grp-${mod.id}`} className="mb-3 text-sm font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              {mod.title}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {tools.map((t) => (
                <li key={t.id}>
                  <Link
                    to={`/tools?tool=${t.id}`}
                    className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-brand-400 hover:bg-brand-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700 dark:hover:bg-slate-900/60"
                  >
                    <span className="font-semibold text-slate-900 group-hover:text-brand-800 dark:text-white dark:group-hover:text-brand-300">{t.title}</span>
                    <span className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-300">{t.answers}</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-400">
                      Open <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function ToolView({ tool, query, setQuery }: { tool: ToolMeta; query: string; setQuery: (v: string) => void }) {
  const Component = COMPONENTS[tool.id];
  const mod = MODULE_BY_ID[tool.module];
  const list = useMemo(() => TOOLS.filter((t) => matches(t, query) || t.id === tool.id), [query, tool.id]);
  const idx = TOOLS.findIndex((t) => t.id === tool.id);
  const prev = TOOLS[idx - 1];
  const next = TOOLS[idx + 1];
  useEffect(() => window.scrollTo({ top: 0 }), []);
  return (
    <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-20 max-h-[calc(100dvh-6rem)] space-y-4 overflow-y-auto pr-1">
          <Link to="/tools" className="btn-ghost !px-2 text-sm">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All calculators
          </Link>
          <SearchBox value={query} onChange={setQuery} />
          <nav aria-label="Calculators" className="space-y-4 text-sm">
            {grouped(list).map(({ mod: m, tools }) => (
              <div key={m.id}>
                <div className="mb-1 px-2 text-[0.7rem] font-semibold tracking-wider text-slate-500 uppercase">{m.short}</div>
                <ul className="space-y-0.5">
                  {tools.map((t) => (
                    <li key={t.id}>
                      <Link
                        to={`/tools?tool=${t.id}`}
                        aria-current={t.id === tool.id ? 'page' : undefined}
                        className={cx(
                          'block rounded-lg px-2 py-1.5 leading-snug transition-colors',
                          t.id === tool.id ? 'bg-brand-50 font-semibold text-brand-800 dark:bg-brand-950/60 dark:text-brand-200' : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70',
                        )}
                      >
                        {t.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </aside>

      <div className="min-w-0">
        <Link to="/tools" className="btn-ghost mb-3 !px-2 text-sm lg:hidden">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All calculators
        </Link>
        <PageHeader eyebrow={mod.title} title={tool.title} lead={tool.answers} />
        <div className="-mt-4 mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <Link to={`${mod.path}#${tool.section}`} className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline dark:text-brand-400">
            <BookOpen className="h-4 w-4" aria-hidden /> Learn the reasoning: {sectionTitle(tool)}
          </Link>
          {tool.refs.length > 0 && <Cite ids={tool.refs} />}
        </div>
        <div data-testid="tool-body">
          <Component />
        </div>
        <nav className="mt-10 flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-6 dark:border-slate-800" aria-label="Calculator navigation">
          {prev ? (
            <Link to={`/tools?tool=${prev.id}`} className="btn-secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden /> {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={`/tools?tool=${next.id}`} className="btn-secondary">
              {next.title} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}

export default function Tools() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState('');
  const id = params.get('tool');
  const tool = id ? TOOL_BY_ID[id as ToolId] : undefined;
  // key: remount the tool (fresh inputs) when switching calculators.
  return tool ? <ToolView key={tool.id} tool={tool} query={query} setQuery={setQuery} /> : <ToolIndex query={query} setQuery={setQuery} missing={id} />;
}
