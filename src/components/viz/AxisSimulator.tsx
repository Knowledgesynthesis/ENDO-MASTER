import { useState } from 'react';
import { ArrowDown, ArrowUp, Minus, Pill, Zap } from 'lucide-react';
import { cx } from '../ui/primitives';

export type Level = 'very-high' | 'high' | 'normal' | 'low' | 'very-low';

export interface AxisScenario {
  id: string;
  name: string;
  /** Index of the diseased organ (0 top, 1 pituitary, 2 gland) or an external source. */
  lesion: 0 | 1 | 2 | 'exogenous' | 'ectopic' | null;
  lesionLabel?: string;
  levels: [Level, Level, Level];
  labs: string;
  explanation: string;
  examples?: string;
}

export interface AxisConfig {
  organs: [string, string, string];
  hormones: [string, string, string];
  scenarios: AxisScenario[];
  exogenousLabel?: string;
  ectopicLabel?: string;
}

const LEVEL_META: Record<Level, { bars: number; label: string; color: string; icon: 'up2' | 'up' | 'eq' | 'down' | 'down2' }> = {
  'very-high': { bars: 5, label: 'very high', color: 'bg-rose-500', icon: 'up2' },
  high: { bars: 4, label: 'high', color: 'bg-amber-500', icon: 'up' },
  normal: { bars: 3, label: 'normal', color: 'bg-emerald-500', icon: 'eq' },
  low: { bars: 2, label: 'low', color: 'bg-sky-500', icon: 'down' },
  'very-low': { bars: 1, label: 'very low', color: 'bg-indigo-500', icon: 'down2' },
};

function LevelMeter({ hormone, level }: { hormone: string; level: Level }) {
  const m = LEVEL_META[level];
  return (
    <div className="flex items-center gap-2" aria-label={`${hormone} ${m.label}`}>
      <div className="flex h-8 items-end gap-0.5" aria-hidden>
        {[1, 2, 3, 4, 5].map((b) => (
          <span key={b} className={cx('w-1.5 rounded-sm transition-all duration-500', b <= m.bars ? m.color : 'bg-slate-200 dark:bg-slate-700')} style={{ height: `${b * 6 + 2}px` }} />
        ))}
      </div>
      <div className="leading-tight">
        <div className="text-sm font-bold text-slate-900 dark:text-white">{hormone}</div>
        <div className="flex items-center gap-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
          {m.icon === 'up2' && (
            <>
              <ArrowUp className="h-3 w-3" aria-hidden />
              <ArrowUp className="-ml-1.5 h-3 w-3" aria-hidden />
            </>
          )}
          {m.icon === 'up' && <ArrowUp className="h-3 w-3" aria-hidden />}
          {m.icon === 'eq' && <Minus className="h-3 w-3" aria-hidden />}
          {m.icon === 'down' && <ArrowDown className="h-3 w-3" aria-hidden />}
          {m.icon === 'down2' && (
            <>
              <ArrowDown className="h-3 w-3" aria-hidden />
              <ArrowDown className="-ml-1.5 h-3 w-3" aria-hidden />
            </>
          )}
          {m.label}
        </div>
      </div>
    </div>
  );
}

function Pipe({ level, label }: { level: Level; label: string }) {
  const w = { 'very-high': 'w-2.5', high: 'w-2', normal: 'w-1.5', low: 'w-1', 'very-low': 'w-0.5' }[level];
  const o = { 'very-high': 'opacity-100', high: 'opacity-90', normal: 'opacity-80', low: 'opacity-50', 'very-low': 'opacity-30' }[level];
  return (
    <div className="flex h-12 items-stretch justify-center" aria-hidden>
      <div className={cx('rounded-full bg-gradient-to-b from-brand-400 to-brand-600 transition-all duration-500', w, o)} title={label} />
    </div>
  );
}

export function AxisSimulator({ config, initial }: { config: AxisConfig; initial?: string }) {
  const [id, setId] = useState(initial ?? config.scenarios[0].id);
  const sc = config.scenarios.find((s) => s.id === id) ?? config.scenarios[0];
  const feedbackStrength = sc.levels[2];

  return (
    <div className="card">
      <div className="mb-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Scenario">
        {config.scenarios.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={s.id === sc.id}
            type="button"
            onClick={() => setId(s.id)}
            className={cx(
              'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
              s.id === sc.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:text-slate-200',
            )}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <div className="relative">
          {/* feedback bracket */}
          <div
            className={cx(
              'absolute top-6 right-0 bottom-6 w-10 rounded-r-2xl border-y-2 border-r-2 border-dashed transition-opacity duration-500',
              LEVEL_META[feedbackStrength].bars >= 4 ? 'border-rose-400 opacity-100' : LEVEL_META[feedbackStrength].bars === 3 ? 'border-slate-400 opacity-70' : 'border-slate-300 opacity-40',
            )}
            aria-hidden
          />
          <div className="absolute top-1/2 -right-1 -translate-y-1/2 rounded-full bg-white px-1 text-[0.65rem] font-bold text-rose-600 dark:bg-slate-900" aria-hidden>
            − feedback
          </div>
          <div className="pr-12">
            {config.organs.map((organ, i) => (
              <div key={organ}>
                <div
                  className={cx(
                    'relative rounded-xl border-2 p-3 transition-all duration-300',
                    sc.lesion === i ? 'border-rose-500 bg-rose-50 shadow-[0_0_0_4px_rgba(244,63,94,0.15)] dark:bg-rose-950/40' : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60',
                  )}
                >
                  <div className="mb-1 text-[0.7rem] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">{organ}</div>
                  <LevelMeter hormone={config.hormones[i]} level={sc.levels[i]} />
                  {sc.lesion === i && sc.lesionLabel && (
                    <span className="absolute -top-2.5 right-2 inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[0.65rem] font-bold text-white">
                      <Zap className="h-3 w-3" aria-hidden /> {sc.lesionLabel}
                    </span>
                  )}
                </div>
                {i < 2 && <Pipe level={sc.levels[i]} label={config.hormones[i]} />}
              </div>
            ))}
            {sc.lesion === 'exogenous' && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-dashed border-violet-400 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-800 dark:bg-violet-950/40 dark:text-violet-200">
                <Pill className="h-4 w-4" aria-hidden /> {sc.lesionLabel ?? config.exogenousLabel ?? 'Exogenous hormone'}
              </div>
            )}
            {sc.lesion === 'ectopic' && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-dashed border-rose-400 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
                <Zap className="h-4 w-4" aria-hidden /> {sc.lesionLabel ?? config.ectopicLabel ?? 'Ectopic source'}
              </div>
            )}
          </div>
        </div>
        <div className="space-y-3" aria-live="polite">
          <div className="rounded-xl bg-slate-900 px-4 py-3 font-mono text-sm text-emerald-300 dark:bg-black">{sc.labs}</div>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{sc.explanation}</p>
          {sc.examples && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Causes: </span>
              {sc.examples}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
