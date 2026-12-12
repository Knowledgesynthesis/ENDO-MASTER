import { useState } from 'react';
import { ModuleShell, Section } from '../../components/module/ModuleShell';
import { KeyNumbers, Steps } from '../../components/module/content';
import { Callout, Cite, cx, fmt, ResultBox, Stat, Toggle, type Tone } from '../../components/ui/primitives';
import { AcidBaseTool, OsmolalityTool, UnitConverterTool } from '../../components/tools/LabTools';
import { albuminCorrectedAnionGap, anionGap, deltaRatio, effectiveOsmolality, interpretDeltaRatio } from '../../lib/clinical/acidbase';

/* ------------------------------------------------------------------ */
/* Gamblegram: electroneutrality made visible                           */
/* ------------------------------------------------------------------ */

interface GPreset {
  id: string;
  label: string;
  na: number;
  cl: number;
  hco3: number;
  alb: number;
  note: string;
}

const G_PRESETS: GPreset[] = [
  { id: 'normal', label: 'Normal', na: 140, cl: 104, hco3: 24, alb: 4, note: 'Sodium is balanced by chloride, bicarbonate and a small gap of unmeasured anions — mostly albumin.' },
  { id: 'dka', label: 'DKA', na: 136, cl: 100, hco3: 10, alb: 4, note: 'Ketoacids donate H⁺ that consume bicarbonate; their anions fill the gap. The gap rises about as much as bicarbonate falls.' },
  { id: 'diarrhoea', label: 'Diarrhoea', na: 138, cl: 114, hco3: 14, alb: 4, note: 'Bicarbonate is lost and chloride takes its place: the gap stays normal. Saline resuscitation produces the same picture.' },
  { id: 'dkaVomit', label: 'DKA + vomiting', na: 136, cl: 88, hco3: 16, alb: 4, note: 'The gap has risen far more than bicarbonate has fallen: vomiting added bicarbonate (and removed chloride). Delta ratio above 2.' },
  { id: 'lowAlb', label: 'Sepsis, albumin 2', na: 138, cl: 110, hco3: 18, alb: 2, note: 'The gap looks normal only because albumin has fallen. Corrected, it is high: lactate is hiding.' },
  { id: 'vomit', label: 'Vomiting', na: 140, cl: 94, hco3: 34, alb: 4, note: 'Loss of HCl: chloride falls, bicarbonate rises — metabolic alkalosis with a normal gap.' },
];

function Gamblegram() {
  const [id, setId] = useState('dkaVomit');
  const p = G_PRESETS.find((x) => x.id === id)!;
  const [na, setNa] = useState(p.na);
  const [cl, setCl] = useState(p.cl);
  const [hco3, setHco3] = useState(p.hco3);
  const [alb, setAlb] = useState(p.alb);
  const pick = (x: GPreset) => {
    setId(x.id);
    setNa(x.na);
    setCl(x.cl);
    setHco3(x.hco3);
    setAlb(x.alb);
  };
  const ag = anionGap(na, cl, hco3);
  const agc = albuminCorrectedAnionGap(ag, alb);
  const albShare = Math.min(Math.max(ag, 0), 2.5 * alb);
  const other = Math.max(0, ag - albShare);
  const dr = deltaRatio(agc, hco3);
  const highAg = agc > 12;
  let verdict: { tone: Tone; title: string; body: string };
  if (ag < 3) {
    verdict = { tone: 'warn', title: 'Very low anion gap', body: 'Think laboratory error, a cationic paraprotein (IgG myeloma), lithium toxicity or bromide (falsely high chloride) — and low albumin.' };
  } else if (hco3 < 22) {
    verdict = highAg
      ? { tone: 'danger', title: 'High-anion-gap acidosis', body: dr != null ? interpretDeltaRatio(dr).text : '' }
      : { tone: 'warn', title: 'Normal-anion-gap (hyperchloraemic) acidosis', body: 'Bicarbonate lost from gut or kidney, or chloride gained (saline). Urine anion gap separates gut from kidney.' };
  } else if (hco3 > 28) {
    verdict = highAg
      ? { tone: 'danger', title: 'Metabolic alkalosis with a hidden high-gap acidosis', body: 'Bicarbonate is high, yet unmeasured anions have accumulated: two disorders.' }
      : { tone: 'info', title: 'Metabolic alkalosis', body: 'Check urine chloride: low with vomiting or past diuretics; high with ongoing diuretics or mineralocorticoid excess.' };
  } else {
    verdict = highAg
      ? { tone: 'danger', title: 'High gap with normal bicarbonate', body: 'An acidosis and an alkalosis cancelling out — the gap gives it away.' }
      : { tone: 'ok', title: 'No metabolic disorder on these numbers', body: 'Confirm with pH and PaCO₂ below.' };
  }
  const scale = 160;
  const h = (v: number) => `${(Math.max(0, v) / scale) * 100}%`;
  const preset = G_PRESETS.find((x) => x.id === id);
  const untouched = preset && preset.na === na && preset.cl === cl && preset.hco3 === hco3 && preset.alb === alb;
  const sliders: { label: string; v: number; set: (n: number) => void; min: number; max: number; step: number; unit: string }[] = [
    { label: 'Na⁺', v: na, set: setNa, min: 115, max: 160, step: 1, unit: 'mmol/L' },
    { label: 'Cl⁻', v: cl, set: setCl, min: 80, max: 125, step: 1, unit: 'mmol/L' },
    { label: 'HCO₃⁻', v: hco3, set: setHco3, min: 4, max: 45, step: 1, unit: 'mmol/L' },
    { label: 'Albumin', v: alb, set: setAlb, min: 1, max: 5, step: 0.1, unit: 'g/dL' },
  ];
  return (
    <div className="card">
      <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Scenario">
        {G_PRESETS.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={x.id === id}
            onClick={() => pick(x)}
            className={cx('rounded-full border px-3 py-1 text-xs font-semibold transition-colors', x.id === id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:text-slate-200')}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="flex items-end justify-center gap-6">
          <div className="flex flex-col items-center">
            <div className="flex h-72 w-24 flex-col justify-end overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800" role="img" aria-label={`Cations: sodium ${na}`}>
              <div className="flex items-center justify-center bg-sky-500 text-xs font-bold text-white transition-all" style={{ height: h(na) }}>
                Na⁺ {na}
              </div>
            </div>
            <span className="mt-1 text-xs font-semibold text-slate-500">Cations</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex h-72 w-24 flex-col justify-end overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800" role="img" aria-label={`Anions: chloride ${cl}, bicarbonate ${hco3}, gap ${ag}`}>
              <div className="flex items-center justify-center bg-rose-500 text-[0.7rem] font-bold text-white transition-all" style={{ height: h(other) }} title="Other unmeasured anions">
                {other >= 5 && `acids ${fmt(other, 0)}`}
              </div>
              <div className="flex items-center justify-center bg-violet-400 text-[0.7rem] font-bold text-white transition-all" style={{ height: h(albShare) }} title="Albumin">
                {albShare >= 5 && `alb ${fmt(albShare, 0)}`}
              </div>
              <div className="flex items-center justify-center bg-emerald-500 text-xs font-bold text-white transition-all" style={{ height: h(hco3) }}>
                HCO₃⁻ {hco3}
              </div>
              <div className="flex items-center justify-center bg-amber-500 text-xs font-bold text-white transition-all" style={{ height: h(cl) }}>
                Cl⁻ {cl}
              </div>
            </div>
            <span className="mt-1 text-xs font-semibold text-slate-500">Anions</span>
          </div>
        </div>
        <div className="space-y-3" aria-live="polite">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {sliders.map((s) => (
              <div key={s.label}>
                <label className="label" htmlFor={`gg-${s.label}`}>
                  {s.label}: {s.v} {s.unit}
                </label>
                <input id={`gg-${s.label}`} type="range" min={s.min} max={s.max} step={s.step} value={s.v} onChange={(e) => s.set(Number(e.target.value))} className="w-full accent-brand-600" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Anion gap" value={fmt(ag, 0)} unit="mmol/L" />
            <Stat label="Albumin-corrected" value={fmt(agc, 1)} unit="mmol/L" tone={highAg ? 'danger' : 'neutral'} />
            <Stat label="Delta ratio" value={dr == null ? '—' : fmt(dr, 1)} />
          </div>
          <ResultBox tone={verdict.tone} title={verdict.title}>
            {verdict.body && <p>{verdict.body}</p>}
          </ResultBox>
          {untouched && preset && <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{preset.note}</p>}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tonicity: which osmoles move water                                   */
/* ------------------------------------------------------------------ */

function TonicityCell() {
  const [glu, setGlu] = useState(100);
  const [bun, setBun] = useState(14);
  const [etoh, setEtoh] = useState(0);
  const na = 140;
  const eff = effectiveOsmolality(na, glu);
  const total = eff + bun / 2.8 + etoh / 3.7;
  const base = effectiveOsmolality(140, 100);
  const r = 70 * Math.cbrt(base / eff);
  return (
    <div className="card">
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          {[
            { id: 'glu', label: `Glucose ${glu} mg/dL`, v: glu, set: setGlu, max: 1200 },
            { id: 'bun', label: `BUN ${bun} mg/dL`, v: bun, set: setBun, max: 200 },
            { id: 'etoh', label: `Ethanol ${etoh} mg/dL`, v: etoh, set: setEtoh, max: 400 },
          ].map((s) => (
            <div key={s.id}>
              <label htmlFor={`ton-${s.id}`} className="label">
                {s.label}
              </label>
              <input id={`ton-${s.id}`} type="range" min={0} max={s.max} step={s.id === 'bun' ? 1 : 10} value={s.v} onChange={(e) => s.set(Number(e.target.value))} className="w-full accent-brand-600" />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Total osmolality" value={fmt(total, 0)} unit="mOsm/kg" />
            <Stat label="Tonicity (effective)" value={fmt(eff, 0)} unit="mOsm/kg" tone={eff > 300 ? 'danger' : 'neutral'} />
          </div>
        </div>
        <div className="flex flex-col items-center justify-center">
          <svg viewBox="0 0 200 200" className="h-48 w-48" role="img" aria-label={`Brain cell volume ${fmt((base / eff) * 100, 0)}% of normal`}>
            <circle cx={100} cy={100} r={70} fill="none" strokeDasharray="4 4" className="stroke-slate-400" />
            <circle cx={100} cy={100} r={r} className="fill-sky-400/40 stroke-sky-600 transition-all" strokeWidth={3} />
            <text x={100} y={104} textAnchor="middle" className="fill-slate-800 text-[13px] font-semibold dark:fill-slate-100">
              {fmt((base / eff) * 100, 0)}% volume
            </text>
          </svg>
          <p className="mt-2 text-center text-sm text-slate-700 dark:text-slate-300">
            Glucose (without insulin) stays outside cells and pulls water out. Urea and ethanol cross membranes: they raise measured osmolality but not tonicity.
          </p>
          <p className="mt-1 text-center text-xs text-slate-500">Sodium held at 140 for clarity; in reality water leaving cells dilutes it.</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toxic alcohols: the gaps change places                               */
/* ------------------------------------------------------------------ */

function ToxicTimeline() {
  const [t, setT] = useState(8);
  const [antidote, setAntidote] = useState(false);
  const A0 = 40;
  const k = 0.12;
  const tBlock = 6;
  const parent = (h: number) => (antidote && h > tBlock ? A0 * Math.exp(-k * tBlock) * Math.exp(-0.015 * (h - tBlock)) : A0 * Math.exp(-k * h));
  const metabolised = (h: number) => A0 - (antidote && h > tBlock ? A0 * Math.exp(-k * tBlock) : parent(h));
  const osmGap = (h: number) => 4 + parent(h);
  const agap = (h: number) => 12 + 0.55 * metabolised(h);
  const W = 520;
  const H = 240;
  const pad = { l: 40, r: 14, t: 12, b: 34 };
  const x = (h: number) => pad.l + (h / 48) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / 50) * (H - pad.t - pad.b);
  const line = (f: (h: number) => number) =>
    Array.from({ length: 97 }, (_, i) => i / 2)
      .map((h, i) => `${i ? 'L' : 'M'}${x(h).toFixed(1)},${y(f(h)).toFixed(1)}`)
      .join(' ');
  const og = osmGap(t);
  const an = agap(t);
  return (
    <div className="card">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-white dark:bg-slate-950" role="img" aria-label={`At ${t} h: osmolar gap ${fmt(og, 0)}, anion gap ${fmt(an, 0)}`}>
            <rect x={pad.l} y={y(10)} width={W - pad.l - pad.r} height={y(0) - y(10)} className="fill-emerald-500/10" />
            <rect x={pad.l} y={y(12)} width={W - pad.l - pad.r} height={y(10) - y(12)} className="fill-emerald-500/5" />
            <path d={line(osmGap)} fill="none" strokeWidth={3} className="stroke-violet-600" />
            <path d={line(agap)} fill="none" strokeWidth={3} className="stroke-rose-600" />
            {antidote && <line x1={x(tBlock)} x2={x(tBlock)} y1={pad.t} y2={H - pad.b} strokeDasharray="4 4" className="stroke-emerald-600" />}
            <line x1={x(t)} x2={x(t)} y1={pad.t} y2={H - pad.b} className="stroke-slate-900/30 dark:stroke-white/30" />
            <circle cx={x(t)} cy={y(og)} r={6} className="fill-violet-600 stroke-white" strokeWidth={2} />
            <circle cx={x(t)} cy={y(an)} r={6} className="fill-rose-600 stroke-white" strokeWidth={2} />
            <text x={x(1)} y={y(osmGap(1)) - 8} className="fill-violet-700 text-[11px] font-semibold dark:fill-violet-300">
              osmolar gap
            </text>
            <text x={x(40)} y={y(agap(40)) - 8} textAnchor="end" className="fill-rose-700 text-[11px] font-semibold dark:fill-rose-300">
              anion gap
            </text>
            {[0, 12, 24, 36, 48].map((hh) => (
              <text key={hh} x={x(hh)} y={H - pad.b + 16} textAnchor="middle" className="fill-slate-500 text-[11px]">
                {hh} h
              </text>
            ))}
            {[0, 10, 20, 30, 40, 50].map((v) => (
              <text key={v} x={pad.l - 6} y={y(v) + 4} textAnchor="end" className="fill-slate-500 text-[11px]">
                {v}
              </text>
            ))}
          </svg>
          <label htmlFor="tox-t" className="label mt-2">
            Hours after ingestion: {t}
          </label>
          <input id="tox-t" type="range" min={0} max={48} step={1} value={t} onChange={(e) => setT(Number(e.target.value))} className="w-full accent-brand-600" />
        </div>
        <div className="space-y-3" aria-live="polite">
          <Toggle label="Fomepizole at 6 h" checked={antidote} onChange={setAntidote} hint="Blocks alcohol dehydrogenase: the parent alcohol lingers, no new toxic acid forms." />
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Osmolar gap" value={fmt(og, 0)} unit="mOsm/kg" tone={og > 10 ? 'danger' : 'neutral'} />
            <Stat label="Anion gap" value={fmt(an, 0)} unit="mmol/L" tone={an > 14 ? 'danger' : 'neutral'} />
          </div>
          <ResultBox tone={og > 10 && an <= 14 ? 'warn' : an > 14 && og <= 10 ? 'danger' : og > 10 ? 'danger' : 'info'} title={og > 10 && an <= 14 ? 'Early: osmolar gap only' : an > 14 && og <= 10 ? 'Late: anion gap only — the osmolar gap has closed' : og > 10 ? 'Both gaps open' : 'Neither gap open'}>
            <p>Methanol and ethylene glycol are osmoles; their metabolites (formate, glycolate, oxalate) are the acids that blind and destroy kidneys. Neither gap alone rules poisoning out.</p>
          </ResultBox>
          <p className="text-xs text-slate-500">
            Schematic curves. <Cite ids={['kraut2018']} />
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Immunoassay interference matrix                                       */
/* ------------------------------------------------------------------ */

type Interferent = 'biotin' | 'heterophile' | 'macro' | 'hook';
type Format = 'sandwich' | 'competitive';

const EFFECT: Record<Interferent, Record<Format, { dir: '↑' | '↓' | '±' | '—'; text: string }>> = {
  biotin: {
    sandwich: { dir: '↓', text: 'Free biotin occupies streptavidin, so the biotinylated capture antibody cannot bind: less signal, falsely low (TSH, PTH, troponin).' },
    competitive: { dir: '↑', text: 'Less labelled tracer binds, and in a competitive assay less signal means more analyte: falsely high (FT4, FT3). Low TSH + high FT4 mimics Graves’ disease.' },
  },
  heterophile: {
    sandwich: { dir: '↑', text: 'Human anti-animal antibodies bridge capture and detection antibodies without any analyte: usually falsely high (TSH, hCG, troponin, calcitonin).' },
    competitive: { dir: '±', text: 'Less common and unpredictable in direction.' },
  },
  macro: {
    sandwich: { dir: '↑', text: 'Hormone bound to IgG (macroprolactin, macro-TSH) is measured but biologically inactive and cleared slowly: high result, no clinical effect.' },
    competitive: { dir: '—', text: 'Described mainly for prolactin and TSH, both measured by sandwich assays.' },
  },
  hook: {
    sandwich: { dir: '↓', text: 'In one-step sandwich assays, huge concentrations saturate both antibodies separately: the result is falsely low (prolactin, hCG, thyroglobulin, calcitonin). Dilute and repeat.' },
    competitive: { dir: '—', text: 'Not a feature of competitive assays.' },
  },
};

const DIR_STYLE: Record<string, string> = {
  '↑': 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  '↓': 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200',
  '±': 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  '—': 'bg-slate-100 text-slate-500 dark:bg-slate-800',
};

const INTERFERENTS: { id: Interferent; label: string }[] = [
  { id: 'biotin', label: 'Biotin' },
  { id: 'heterophile', label: 'Heterophile antibodies' },
  { id: 'macro', label: 'Macro-complexes' },
  { id: 'hook', label: 'Hook effect' },
];

function InterferenceMatrix() {
  const [sel, setSel] = useState<{ i: Interferent; f: Format }>({ i: 'biotin', f: 'competitive' });
  const e = EFFECT[sel.i][sel.f];
  return (
    <div className="card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[28rem] text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-3">Interferent</th>
              <th className="px-2 py-2 text-center">Sandwich assay (large proteins: TSH, PTH, hCG, prolactin)</th>
              <th className="px-2 py-2 text-center">Competitive assay (small molecules: FT4, FT3, steroids)</th>
            </tr>
          </thead>
          <tbody>
            {INTERFERENTS.map((it) => (
              <tr key={it.id} className="border-t border-slate-200 dark:border-slate-800">
                <th scope="row" className="py-2 pr-3 text-left font-semibold text-slate-800 dark:text-slate-100">
                  {it.label}
                </th>
                {(['sandwich', 'competitive'] as Format[]).map((f) => {
                  const c = EFFECT[it.id][f];
                  const on = sel.i === it.id && sel.f === f;
                  return (
                    <td key={f} className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => setSel({ i: it.id, f })}
                        aria-pressed={on}
                        className={cx('w-full rounded-lg px-2 py-1.5 text-lg font-bold transition', DIR_STYLE[c.dir], on ? 'ring-2 ring-brand-600 ring-offset-1 dark:ring-offset-slate-900' : 'opacity-80 hover:opacity-100')}
                        aria-label={`${it.label}, ${f} assay: ${c.dir === '↑' ? 'falsely high' : c.dir === '↓' ? 'falsely low' : c.dir === '±' ? 'variable' : 'not applicable'}`}
                      >
                        {c.dir}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800/60 dark:text-slate-300" aria-live="polite">
        <strong className="text-slate-900 dark:text-white">
          {INTERFERENTS.find((x) => x.id === sel.i)!.label}, {sel.f} assay:
        </strong>{' '}
        {e.text}
      </div>
      <p className="mt-2 text-xs text-slate-500">↑ falsely high · ↓ falsely low · ± variable. Whether an assay uses biotin–streptavidin depends on the platform: ask your laboratory.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export default function Labs() {
  return (
    <ModuleShell id="labs">
      <Section id="acidbase" lead="Blood is electrically neutral: every fall in bicarbonate is matched by a rise in chloride or in unmeasured anions. See it, then run the four steps on a real gas.">
        <Gamblegram />
        <KeyNumbers
          items={[
            { value: '8–12', label: 'mmol/L normal anion gap (assay-dependent: know your lab’s)' },
            { value: '+2.5', label: 'mmol/L to the gap for each 1 g/dL albumin below 4', tone: 'warn' },
            { value: '1.5 × HCO₃⁻ + 8', label: '± 2 mmHg: expected PaCO₂ in metabolic acidosis' },
            { value: '> 2', label: 'delta ratio: a metabolic alkalosis is hiding too', tone: 'danger' },
          ]}
        />
        <AcidBaseTool />
        <div className="grid gap-4 md:grid-cols-2">
          <Callout kind="pitfall" title="A normal pH can hide two disorders" refs={['mehta2008']}>
            Vomiting plus ketoacidosis, or sepsis plus diuretics, can leave pH and bicarbonate near normal. The anion gap and the delta ratio expose the hidden one.
          </Callout>
          <Callout kind="pearl" title="GOLDMARK for a high gap" refs={['mehta2008']}>
            Glycols, oxoproline (chronic paracetamol), L-lactate, D-lactate, methanol, aspirin, renal failure, ketoacidosis.
          </Callout>
        </div>
      </Section>

      <Section id="osm" lead="Osmolality counts every particle; tonicity counts only the ones that move water. The difference explains hyperglycaemia, uraemia — and toxic alcohols.">
        <TonicityCell />
        <OsmolalityTool />
        <ToxicTimeline />
        <Callout kind="danger" title="Suspect a toxic alcohol" refs={['kraut2018']}>
          Unexplained high-gap acidosis, an osmolar gap, visual symptoms (methanol), or kidney injury with crystals (ethylene glycol): give fomepizole on suspicion and call toxicology — do not wait for levels.
        </Callout>
      </Section>

      <Section id="interference" lead="Immunoassays fail in predictable directions. Tap a cell to see why — then use the checklist whenever a result does not fit the patient.">
        <InterferenceMatrix />
        <KeyNumbers
          items={[
            { value: '10 mg/day', label: 'biotin for 7 days was enough to interfere', tone: 'warn' },
            { value: '9 of 23', label: 'biotin-dependent assays affected (39%)' },
            { value: '5 of 8', label: 'competitive assays falsely high', tone: 'danger' },
            { value: '4 of 15', label: 'sandwich assays falsely low' },
            { value: '≥ 50%', label: 'of reported thyroid-assay interferences led to misdiagnosis or wrong treatment', tone: 'danger' },
          ]}
        />
        <Steps
          items={[
            { title: 'Ask about supplements', body: 'Hair, skin and nail products contain milligram doses of biotin; neurology trials used far more. Stop it and repeat after a washout — ask the laboratory how long its platform needs.', refs: ['li2017'] },
            { title: 'Run it on another platform', body: 'Different antibodies and a different capture system rarely share the same interference.' },
            { title: 'Dilute in series', body: 'A true analyte falls in proportion to the dilution; non-linear recovery points to interference or a hook effect.' },
            { title: 'Block or precipitate', body: 'Heterophile-blocking tubes for antibody interference; polyethylene glycol precipitation for macroprolactin and macro-TSH.', refs: ['favresse2018'] },
            { title: 'Talk to the laboratory', body: 'Give the clinical picture. Treating a number that does not fit the patient is the error to avoid.', tone: 'ok' },
          ]}
        />
      </Section>

      <Section id="units" lead="Half of endocrinology’s numeric errors are unit errors. Convert both ways; the factors below cover most daily work.">
        <UnitConverterTool />
        <KeyNumbers
          items={[
            { value: '× 27.59', label: 'cortisol µg/dL → nmol/L' },
            { value: '÷ 18', label: 'glucose mg/dL → mmol/L' },
            { value: '÷ 4', label: 'calcium mg/dL → mmol/L' },
            { value: '× 12.87', label: 'FT4 ng/dL → pmol/L' },
            { value: '× 88.4', label: 'creatinine mg/dL → µmol/L' },
            { value: '× 2.496', label: '25-OH vitamin D ng/mL → nmol/L' },
            { value: '× 0.0347', label: 'testosterone ng/dL → nmol/L' },
            { value: '× 21.2', label: 'prolactin ng/mL → mU/L (assay-dependent)' },
          ]}
        />
      </Section>
    </ModuleShell>
  );
}
