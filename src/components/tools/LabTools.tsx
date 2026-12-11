import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { albuminCorrectedAnionGap, anionGap, calculatedOsmolality, correctedSodium, deltaRatio, effectiveOsmolality, interpretDeltaRatio, osmolarGap, respiratoryCompensation, wintersExpectedPco2 } from '../../lib/clinical/acidbase';
import { ANALYTES, fromSi, toSi } from '../../lib/clinical/units';
import { interpretHypoPanel, type HypoPanelInput } from '../../lib/clinical/hypoglycemia';
import { BulletList, Card, Cite, cx, fmt, NumberField, ResultBox, Segmented, Stat } from '../ui/primitives';

export function AcidBaseTool() {
  const [ph, setPh] = useState<number | null>(7.18);
  const [pco2, setPco2] = useState<number | null>(22);
  const [na, setNa] = useState<number | null>(136);
  const [cl, setCl] = useState<number | null>(100);
  const [hco3, setHco3] = useState<number | null>(9);
  const [alb, setAlb] = useState<number | null>(4.0);
  const [normalAg, setNormalAg] = useState<number | null>(12);

  const ag = na != null && cl != null && hco3 != null ? anionGap(na, cl, hco3) : null;
  const agc = ag != null && alb != null ? albuminCorrectedAnionGap(ag, alb) : ag;
  const dr = agc != null && hco3 != null ? deltaRatio(agc, hco3, normalAg ?? 12) : null;
  const drI = dr != null ? interpretDeltaRatio(dr) : null;
  const w = hco3 != null ? wintersExpectedPco2(hco3) : null;
  const comp = pco2 != null && hco3 != null ? respiratoryCompensation(pco2, hco3) : null;
  const primary = ph == null ? null : ph < 7.35 ? 'Acidaemia' : ph > 7.45 ? 'Alkalaemia' : 'Normal pH (mixed disorder still possible)';
  const highAg = agc != null && agc > (normalAg ?? 12) + 2;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Blood gas + chemistry">
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="pH" value={ph} onChange={setPh} step={0.01} />
          <NumberField label="PaCO₂" value={pco2} onChange={setPco2} unit="mmHg" />
          <NumberField label="Sodium" value={na} onChange={setNa} unit="mmol/L" />
          <NumberField label="Chloride" value={cl} onChange={setCl} unit="mmol/L" />
          <NumberField label="Bicarbonate" value={hco3} onChange={setHco3} unit="mmol/L" />
          <NumberField label="Albumin" value={alb} onChange={setAlb} unit="g/dL" />
          <NumberField label="Your lab’s normal AG" value={normalAg} onChange={setNormalAg} unit="mmol/L" hint="assay-dependent (≈ 8–12)" />
        </div>
      </Card>
      <div className="space-y-3">
        <ol className="space-y-3">
          <li className="card !p-4">
            <div className="text-xs font-semibold text-slate-500 uppercase">1 · pH</div>
            <div className="font-semibold text-slate-900 dark:text-white">{primary ?? '—'}</div>
          </li>
          <li className="card !p-4">
            <div className="text-xs font-semibold text-slate-500 uppercase">2 · Anion gap</div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Stat label="AG" value={fmt(ag, 0)} unit="mmol/L" />
              <Stat label="Albumin-corrected" value={fmt(agc, 1)} unit="mmol/L" tone={highAg ? 'danger' : 'neutral'} />
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">Each 1 g/dL fall in albumin hides ~2.5 mmol/L of anion gap. High-AG causes: GOLDMARK — glycols, oxoproline (paracetamol), L-lactate, D-lactate, methanol, aspirin, renal failure, ketoacidosis. <Cite ids={['mehta2008']} /></p>
          </li>
          <li className="card !p-4">
            <div className="text-xs font-semibold text-slate-500 uppercase">3 · Delta ratio</div>
            <div className="font-semibold text-slate-900 tabular-nums dark:text-white">{dr == null ? 'Bicarbonate not low' : fmt(dr, 2)}</div>
            {drI && <p className="text-sm text-slate-600 dark:text-slate-300">{drI.text}</p>}
          </li>
          <li className="card !p-4">
            <div className="text-xs font-semibold text-slate-500 uppercase">4 · Respiratory compensation (Winter)</div>
            {w && (
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Expected PaCO₂ = 1.5 × HCO₃ + 8 ± 2 = <strong className="tabular-nums">{fmt(w.low, 0)}–{fmt(w.high, 0)} mmHg</strong> <Cite ids={['winters1967']} />
              </p>
            )}
            {comp && (
              <p className={cx('mt-1 text-sm font-semibold', comp === 'appropriate' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>
                {comp === 'appropriate' ? 'Appropriate compensation' : comp === 'additional-respiratory-acidosis' ? 'PaCO₂ too high → coexisting respiratory acidosis (tiring, sedated, neuromuscular)' : 'PaCO₂ too low → coexisting respiratory alkalosis (sepsis, salicylate, pain)'}
              </p>
            )}
          </li>
        </ol>
      </div>
    </div>
  );
}

export function OsmolalityTool() {
  const [na, setNa] = useState<number | null>(138);
  const [glu, setGlu] = useState<number | null>(110);
  const [bun, setBun] = useState<number | null>(14);
  const [etoh, setEtoh] = useState<number | null>(0);
  const [measured, setMeasured] = useState<number | null>(322);
  const calc = na != null && glu != null && bun != null ? calculatedOsmolality(na, glu, bun, etoh ?? 0) : null;
  const eff = na != null && glu != null ? effectiveOsmolality(na, glu) : null;
  const gap = calc != null && measured != null ? osmolarGap(measured, calc) : null;
  const cNa16 = na != null && glu != null ? correctedSodium(na, glu, 1.6) : null;
  const cNa24 = na != null && glu != null ? correctedSodium(na, glu, 2.4) : null;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Inputs">
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Sodium" value={na} onChange={setNa} unit="mmol/L" />
          <NumberField label="Glucose" value={glu} onChange={setGlu} unit="mg/dL" />
          <NumberField label="BUN" value={bun} onChange={setBun} unit="mg/dL" />
          <NumberField label="Ethanol" value={etoh} onChange={setEtoh} unit="mg/dL" hint="0 if none" />
          <NumberField label="Measured osmolality" value={measured} onChange={setMeasured} unit="mOsm/kg" />
        </div>
      </Card>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Calculated osm" value={fmt(calc, 0)} unit="mOsm/kg" />
          <Stat label="Effective (tonicity)" value={fmt(eff, 0)} unit="mOsm/kg" />
          <Stat label="Osmolar gap" value={fmt(gap, 0)} unit="mOsm/kg" tone={gap != null && gap > 10 ? 'danger' : 'neutral'} />
          <Stat label="Corrected Na (1.6 / 2.4)" value={`${fmt(cNa16, 0)} / ${fmt(cNa24, 0)}`} unit="mmol/L" />
        </div>
        {gap != null && gap > 10 && (
          <ResultBox tone="danger" title="Osmolar gap > 10">
            <p>Unmeasured osmoles: toxic alcohols (methanol, ethylene glycol — gap falls as they are metabolised into anion-gap acids), ethanol not entered, isopropanol (gap without acidosis, ketosis without acidosis), mannitol, glycine, propylene glycol (lorazepam infusions). Severe DKA, lactic acidosis and CKD can raise the gap modestly.</p>
          </ResultBox>
        )}
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Calculated = 2 Na + glucose/18 + BUN/2.8 (+ ethanol/3.7). Corrected Na: 1.6 per 100 mg/dL above 100 (consensus) vs 2.4 (Hillier; better when glucose &gt; 400). <Cite ids={['hillier1999', 'dka2024']} />
        </p>
      </div>
    </div>
  );
}

export function UnitConverterTool() {
  const [id, setId] = useState('cortisol');
  const [dir, setDir] = useState<'toSi' | 'fromSi'>('toSi');
  const [v, setV] = useState<number | null>(18);
  const a = ANALYTES.find((x) => x.id === id)!;
  const out = v == null ? null : dir === 'toSi' ? toSi(a, v) : fromSi(a, v);
  return (
    <Card title="Unit converter">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-end">
        <div>
          <label className="label" htmlFor="analyte">
            Analyte
          </label>
          <select id="analyte" className="input" value={id} onChange={(e) => setId(e.target.value)}>
            {ANALYTES.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn-secondary" onClick={() => setDir((d) => (d === 'toSi' ? 'fromSi' : 'toSi'))} aria-label="Swap direction">
          <ArrowLeftRight className="h-4 w-4" aria-hidden />
        </button>
        <NumberField label={`Value (${dir === 'toSi' ? a.conventional : a.si})`} value={v} onChange={setV} unit={dir === 'toSi' ? a.conventional : a.si} />
      </div>
      <div className="mt-4 rounded-xl bg-slate-900 px-4 py-3 font-mono text-lg text-emerald-300 dark:bg-black">
        {v ?? '—'} {dir === 'toSi' ? a.conventional : a.si} = <strong>{out == null ? '—' : fmt(out, out < 1 ? 3 : out < 10 ? 2 : 1)}</strong> {dir === 'toSi' ? a.si : a.conventional}
      </div>
      {a.note && <p className="mt-2 text-xs text-slate-500">{a.note}</p>}
    </Card>
  );
}

const PRESETS: { name: string; v: HypoPanelInput }[] = [
  { name: 'Insulinoma', v: { glucose: 42, insulin: 14, cPeptide: 2.1, proinsulin: 38, bohb: 0.2, glucagonRise: 45, secretagogueScreen: 'negative', insulinAntibodies: 'negative' } },
  { name: 'Covert insulin', v: { glucose: 38, insulin: 96, cPeptide: 0.1, proinsulin: 2, bohb: 0.1, glucagonRise: 50, secretagogueScreen: 'negative', insulinAntibodies: 'negative' } },
  { name: 'Sulfonylurea', v: { glucose: 40, insulin: 18, cPeptide: 2.6, proinsulin: 25, bohb: 0.2, glucagonRise: 40, secretagogueScreen: 'positive', insulinAntibodies: 'negative' } },
  { name: 'IGF-2 tumour', v: { glucose: 36, insulin: 1, cPeptide: 0.1, proinsulin: 2, bohb: 0.3, glucagonRise: 38, secretagogueScreen: 'negative', insulinAntibodies: 'negative' } },
  { name: 'Adrenal insufficiency', v: { glucose: 48, insulin: 1, cPeptide: 0.2, proinsulin: 2, bohb: 3.6, glucagonRise: 12, secretagogueScreen: 'negative', insulinAntibodies: 'negative' } },
];

export function HypoPanelTool() {
  type Panel = Omit<HypoPanelInput, 'glucose'> & { glucose: number | null };
  const [p, setP] = useState<Panel>(PRESETS[0].v);
  const set = <K extends keyof Panel>(k: K, v: Panel[K]) => setP((x) => ({ ...x, [k]: v }));
  const r = p.glucose == null ? null : interpretHypoPanel({ ...p, glucose: p.glucose });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 uppercase">Load a pattern:</span>
        {PRESETS.map((x) => (
          <button key={x.name} type="button" className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold hover:border-brand-500 hover:text-brand-700 dark:border-slate-700" onClick={() => setP(x.v)}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Sample drawn during hypoglycaemia">
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Glucose" value={p.glucose} onChange={(v) => set('glucose', v)} unit="mg/dL" hint="< 55 required" />
            <NumberField label="Insulin" value={p.insulin} onChange={(v) => set('insulin', v)} unit="µU/mL" hint="≥ 3 = inappropriate" />
            <NumberField label="C-peptide" value={p.cPeptide} onChange={(v) => set('cPeptide', v)} unit="ng/mL" hint="≥ 0.6 = endogenous" />
            <NumberField label="Proinsulin" value={p.proinsulin} onChange={(v) => set('proinsulin', v)} unit="pmol/L" hint="≥ 5" />
            <NumberField label="β-hydroxybutyrate" value={p.bohb} onChange={(v) => set('bohb', v)} unit="mmol/L" hint="≤ 2.7 = insulin effect" />
            <NumberField label="Glucose rise after glucagon" value={p.glucagonRise} onChange={(v) => set('glucagonRise', v)} unit="mg/dL" hint="≥ 25 = insulin effect" />
            <Segmented
              label="Secretagogue screen"
              size="sm"
              value={p.secretagogueScreen}
              onChange={(v) => set('secretagogueScreen', v)}
              options={[
                { value: 'negative', label: 'Neg' },
                { value: 'positive', label: 'Pos' },
                { value: 'not-done', label: 'Not done' },
              ]}
            />
            <Segmented
              label="Insulin antibodies"
              size="sm"
              value={p.insulinAntibodies}
              onChange={(v) => set('insulinAntibodies', v)}
              options={[
                { value: 'negative', label: 'Neg' },
                { value: 'positive', label: 'Pos' },
                { value: 'not-done', label: 'Not done' },
              ]}
            />
          </div>
        </Card>
        <div className="space-y-3">
          {r ? (
            <ResultBox tone={r.mechanism === 'not-diagnostic' || r.mechanism === 'indeterminate' ? 'info' : 'warn'} title={r.title}>
              <p>{r.detail}</p>
              <BulletList items={r.next} />
            </ResultBox>
          ) : (
            <ResultBox tone="neutral" title="Enter the glucose drawn with the sample" />
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Thresholds from the Endocrine Society hypoglycaemia guideline (conventional units). <Cite ids={['cryer2009']} />
          </p>
        </div>
      </div>
    </div>
  );
}
