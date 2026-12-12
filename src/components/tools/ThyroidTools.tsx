import { useCallback, useMemo, useState } from 'react';
import { bwps, BWPS_MAX, DEFAULT_TFT_RANGES, interpretTft, jta, levothyroxineStart, methimazoleStart, tirads, type BwpsChf, type BwpsCns, type BwpsGi, type TftPattern, type TiradsInput } from '../../lib/clinical/thyroid';
import { BulletList, Card, Cite, NumberField, ResultBox, Segmented, Toggle, cx, fmt } from '../ui/primitives';
import { ScoreBar } from '../viz/charts';
import { LabMap, type Zone } from '../viz/LabMap';

export function StormScoreTool() {
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [temp, setTemp] = useState<number | null>(39.1);
  const [hr, setHr] = useState<number | null>(138);
  const [cns, setCns] = useState<BwpsCns>('mild');
  const [gi, setGi] = useState<BwpsGi>('moderate');
  const [chf, setChf] = useState<BwpsChf>('absent');
  const [af, setAf] = useState(true);
  const [precipitant, setPrecipitant] = useState(true);
  const [labs, setLabs] = useState(true);

  const score = bwps({ temp: temp ?? (unit === 'C' ? 37 : 98.6), tempUnit: unit, cns, gi, hr: hr ?? 80, chf, af, precipitant });
  const tempC = temp == null ? null : unit === 'C' ? temp : ((temp - 32) * 5) / 9;
  const j = jta({
    thyrotoxicosis: labs,
    hormonesUnavailable: !labs,
    cns: cns !== 'absent',
    fever: tempC != null && tempC >= 38,
    tachycardia: hr != null && hr >= 130,
    chf: chf === 'severe',
    giHepatic: gi !== 'absent',
  });

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Findings">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 flex flex-wrap items-end gap-3">
            <div className="min-w-[8rem] flex-1">
              <NumberField label="Temperature" value={temp} onChange={setTemp} unit={`°${unit}`} step={0.1} />
            </div>
            <Segmented
              size="sm"
              value={unit}
              onChange={(u) => {
                setUnit(u);
                setTemp((t) => (t == null ? null : u === 'F' ? Math.round((t * 9) / 5 * 10 + 320) / 10 : Math.round(((t - 32) * 5) / 9 * 10) / 10));
              }}
              options={[
                { value: 'C', label: '°C' },
                { value: 'F', label: '°F' },
              ]}
            />
          </div>
          <NumberField label="Heart rate" value={hr} onChange={setHr} unit="/min" />
          <div className="flex items-end">
            <Toggle label="Atrial fibrillation" checked={af} onChange={setAf} />
          </div>
          <div className="col-span-2">
            <Segmented
              label="CNS"
              size="sm"
              value={cns}
              onChange={setCns}
              options={[
                { value: 'absent', label: 'Normal' },
                { value: 'mild', label: 'Agitation' },
                { value: 'moderate', label: 'Delirium/psychosis/lethargy' },
                { value: 'severe', label: 'Seizure/coma' },
              ]}
            />
          </div>
          <div className="col-span-2">
            <Segmented
              label="GI–hepatic"
              size="sm"
              value={gi}
              onChange={setGi}
              options={[
                { value: 'absent', label: 'None' },
                { value: 'moderate', label: 'Diarrhoea/N&V/pain' },
                { value: 'severe', label: 'Unexplained jaundice' },
              ]}
            />
          </div>
          <div className="col-span-2">
            <Segmented
              label="Heart failure"
              size="sm"
              value={chf}
              onChange={setChf}
              options={[
                { value: 'absent', label: 'None' },
                { value: 'mild', label: 'Pedal oedema' },
                { value: 'moderate', label: 'Bibasal crackles' },
                { value: 'severe', label: 'Pulmonary oedema' },
              ]}
            />
          </div>
          <Toggle label="Precipitant identified" hint="infection, surgery, iodine, stopped ATD, delivery…" checked={precipitant} onChange={setPrecipitant} />
          <Toggle label="FT4/FT3 confirmed high" hint="required for JTA TS1" checked={labs} onChange={setLabs} />
        </div>
      </Card>
      <div className="space-y-4">
        <ResultBox
          tone={score.band === 'storm' ? 'danger' : score.band === 'impending' ? 'warn' : 'ok'}
          title={`BWPS ${score.total} — ${score.band === 'storm' ? 'highly suggestive of storm (≥ 45)' : score.band === 'impending' ? 'impending storm (25–44)' : 'storm unlikely (< 25)'}`}
        >
          <ScoreBar items={score.items} max={BWPS_MAX} thresholds={[{ at: 25, label: '25' }, { at: 45, label: '45' }]} />
        </ResultBox>
        <ResultBox tone={j.category === 'TS1' ? 'danger' : j.category === 'TS2' ? 'warn' : 'ok'} title={`JTA: ${j.category === 'not-met' ? 'criteria not met' : j.category}`}>
          <p>{j.reason}</p>
        </ResultBox>
        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-slate-800/50 dark:text-slate-300">
          <p className="font-semibold text-slate-900 dark:text-white">How to use the scores</p>
          <BulletList
            items={[
              'Storm is a clinical diagnosis: thyrotoxicosis plus decompensation. BWPS ≥ 45 or JTA TS1/TS2 with decompensation → treat aggressively now (ATA R34).',
              'BWPS 25–44: clinical judgement — the score over-calls (in one series 40% of compensated thyrotoxic inpatients scored 25–44).',
              'JTA tends to under-call relative to BWPS ≥ 45; use both.',
              'Points use the original Burch–Wartofsky scale; the ATA 2016 Table 6 reprint contains transcription errors (precipitant and severe-heart-failure rows).',
            ]}
          />
          <div className="mt-2">
            <Cite ids={['ata2016', 'burch1993', 'akamizu2012']} />
          </div>
        </div>
      </div>
    </div>
  );
}

const TFT_ZONES: Record<TftPattern, Zone> = {
  euthyroid: { label: 'Euthyroid', fill: 'rgba(16,185,129,0.28)' },
  'primary-hypo': { label: 'Primary hypo', fill: 'rgba(14,165,233,0.35)' },
  'subclinical-hypo': { label: 'Subclinical hypo', fill: 'rgba(125,211,252,0.35)' },
  'overt-hyper': { label: 'Hyperthyroid', fill: 'rgba(244,63,94,0.35)' },
  'subclinical-hyper': { label: 'Subclinical hyper', fill: 'rgba(251,146,60,0.32)' },
  't3-toxicosis': { label: 'T3 toxicosis', fill: 'rgba(251,146,60,0.32)' },
  'central-or-nti': { label: 'Central / NTI', fill: 'rgba(139,92,246,0.3)' },
  'inappropriate-tsh': { label: 'Discordant: check assay', fill: 'rgba(234,179,8,0.32)' },
};

export function TftMapTool() {
  const [tsh, setTsh] = useState<number | null>(12);
  const [ft4, setFt4] = useState<number | null>(0.6);
  const [t3, setT3] = useState<'unknown' | 'low' | 'normal' | 'high'>('unknown');
  const [ranges, setRanges] = useState(DEFAULT_TFT_RANGES);
  const classify = useCallback((x: number, y: number) => interpretTft(y, x, 'unknown', ranges).pattern, [ranges]);
  const res = tsh != null && ft4 != null ? interpretTft(tsh, ft4, t3, ranges) : null;
  const zones = useMemo(() => TFT_ZONES, []);
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="card">
        <LabMap
          title="TSH versus free T4"
          xLabel="Free T4 (ng/dL)"
          yLabel="TSH (mU/L, log)"
          xDomain={[0.2, 4]}
          yDomain={[0.005, 100]}
          yLog
          xTicks={[0.5, 1, 1.5, 2, 2.5, 3, 3.5]}
          yTicks={[0.01, 0.1, 1, 10, 100]}
          classify={classify}
          zones={zones}
          point={{ x: ft4 ?? 1.2, y: tsh ?? 1.5 }}
          onChange={(x, y) => {
            setFt4(x);
            setTsh(y);
          }}
          refLines={{ x: [ranges.ft4Low, ranges.ft4High], y: [ranges.tshLow, ranges.tshHigh] }}
        />
      </div>
      <div className="space-y-4">
        <div className="card grid grid-cols-2 gap-3">
          <NumberField label="TSH" value={tsh} onChange={setTsh} unit="mU/L" />
          <NumberField label="Free T4" value={ft4} onChange={setFt4} unit="ng/dL" hint="× 12.87 = pmol/L" />
          <div className="col-span-2">
            <Segmented
              label="T3 (if measured)"
              size="sm"
              value={t3}
              onChange={setT3}
              options={[
                { value: 'unknown', label: 'n/a' },
                { value: 'low', label: 'Low' },
                { value: 'normal', label: 'Normal' },
                { value: 'high', label: 'High' },
              ]}
            />
          </div>
          <details className="col-span-2 text-xs text-slate-600 dark:text-slate-400">
            <summary className="cursor-pointer font-semibold">Reference ranges (edit to match your lab)</summary>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <NumberField label="TSH low" value={ranges.tshLow} onChange={(v) => v != null && setRanges((r) => ({ ...r, tshLow: v }))} />
              <NumberField label="TSH high" value={ranges.tshHigh} onChange={(v) => v != null && setRanges((r) => ({ ...r, tshHigh: v }))} />
              <NumberField label="FT4 low" value={ranges.ft4Low} onChange={(v) => v != null && setRanges((r) => ({ ...r, ft4Low: v }))} />
              <NumberField label="FT4 high" value={ranges.ft4High} onChange={(v) => v != null && setRanges((r) => ({ ...r, ft4High: v }))} />
            </div>
          </details>
        </div>
        {res && (
          <ResultBox tone={res.tone} title={res.title}>
            <p>{res.summary}</p>
            <div>
              <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Think of</div>
              <BulletList items={res.think} />
            </div>
            <div>
              <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Next</div>
              <BulletList items={res.next} />
            </div>
          </ResultBox>
        )}
      </div>
    </div>
  );
}

export function Lt4Tool() {
  const [weight, setWeight] = useState<number | null>(70);
  const [older, setOlder] = useState(false);
  const r = weight != null ? levothyroxineStart(weight, older) : null;
  return (
    <Card title="Levothyroxine starting dose">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Weight" value={weight} onChange={setWeight} unit="kg" />
        <div className="flex items-end">
          <Toggle label="Older or coronary disease" checked={older} onChange={setOlder} />
        </div>
      </div>
      {r && (
        <div className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <p className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">{r.dose} µg/day</p>
          <p>{r.note}</p>
          <BulletList
            items={[
              'Take on an empty stomach, 30–60 min before breakfast (or at bedtime ≥ 3 h after food) — consistency matters most.',
              'Separate from calcium, iron, PPIs, bile-acid sequestrants by ≥ 4 h.',
              'Recheck TSH 6–8 weeks after any change; target the reference range (0.5–2.5 mU/L in pregnancy, checked every 4 weeks to mid-gestation).',
              'Central hypothyroidism: titrate to FT4 in the upper half of normal; TSH is uninterpretable.',
            ]}
          />
          <Cite ids={['ata2014', 'fleseriu2016', 'ata2026preg']} />
        </div>
      )}
    </Card>
  );
}

const TR_COLORS = ['', 'bg-emerald-500', 'bg-lime-500', 'bg-amber-500', 'bg-orange-500', 'bg-rose-600'];

export function TiradsTool() {
  const [f, setF] = useState<TiradsInput>({
    composition: 'solid',
    echogenicity: 'hypo',
    shape: 'wider',
    margin: 'smooth',
    macrocalcification: false,
    rimCalcification: false,
    punctateFoci: false,
    sizeCm: 1.3,
  });
  const set = <K extends keyof TiradsInput>(k: K, v: TiradsInput[K]) => setF((p) => ({ ...p, [k]: v }));
  const r = tirads(f);
  const spongiform = f.composition === 'spongiform';
  const items = spongiform
    ? [{ label: 'Spongiform', points: 0 }]
    : [
        { label: 'Composition', points: { cystic: 0, mixed: 1, solid: 2 }[f.composition as 'cystic' | 'mixed' | 'solid'] },
        { label: 'Echogenicity', points: { anechoic: 0, iso: 1, hypo: 2, 'very-hypo': 3 }[f.echogenicity] },
        { label: 'Shape', points: f.shape === 'taller' ? 3 : 0 },
        { label: 'Margin', points: { smooth: 0, lobulated: 2, ete: 3 }[f.margin] },
        { label: 'Echogenic foci', points: (f.macrocalcification ? 1 : 0) + (f.rimCalcification ? 2 : 0) + (f.punctateFoci ? 3 : 0) },
      ];
  const maxCm = 4;
  const pct = (cm: number) => `${(Math.min(cm, maxCm) / maxCm) * 100}%`;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Ultrasound features">
        <div className="space-y-3">
          <Segmented
            label="Composition"
            size="sm"
            value={f.composition}
            onChange={(v) => set('composition', v)}
            options={[
              { value: 'cystic', label: 'Cystic' },
              { value: 'spongiform', label: 'Spongiform' },
              { value: 'mixed', label: 'Mixed' },
              { value: 'solid', label: 'Solid' },
            ]}
          />
          <Segmented
            label="Echogenicity"
            size="sm"
            value={f.echogenicity}
            onChange={(v) => set('echogenicity', v)}
            options={[
              { value: 'anechoic', label: 'Anechoic' },
              { value: 'iso', label: 'Hyper/iso' },
              { value: 'hypo', label: 'Hypo' },
              { value: 'very-hypo', label: 'Very hypo' },
            ]}
          />
          <Segmented
            label="Shape (transverse view)"
            size="sm"
            value={f.shape}
            onChange={(v) => set('shape', v)}
            options={[
              { value: 'wider', label: 'Wider than tall' },
              { value: 'taller', label: 'Taller than wide' },
            ]}
          />
          <Segmented
            label="Margin"
            size="sm"
            value={f.margin}
            onChange={(v) => set('margin', v)}
            options={[
              { value: 'smooth', label: 'Smooth/ill-defined' },
              { value: 'lobulated', label: 'Lobulated/irregular' },
              { value: 'ete', label: 'Extrathyroidal' },
            ]}
          />
          <div>
            <div className="label">Echogenic foci (all that apply)</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <Toggle label={'Macro\u00adcalcification'} checked={f.macrocalcification} onChange={(v) => set('macrocalcification', v)} />
              <Toggle label="Rim calcification" checked={f.rimCalcification} onChange={(v) => set('rimCalcification', v)} />
              <Toggle label="Punctate foci" checked={f.punctateFoci} onChange={(v) => set('punctateFoci', v)} />
            </div>
          </div>
          <NumberField label="Maximum diameter" value={f.sizeCm} onChange={(v) => set('sizeCm', v)} unit="cm" step={0.1} min={0} />
          {spongiform && <p className="text-xs text-slate-500">Spongiform nodules score 0 — no other points are added.</p>}
        </div>
      </Card>
      <div className="space-y-4">
        <ResultBox tone={r.level >= 5 ? 'danger' : r.level >= 3 ? 'warn' : 'ok'} title={`${r.points} points · ${r.label}`}>
          <ScoreBar items={items} max={Math.max(14, r.points)} thresholds={[{ at: 2, label: 'TR2' }, { at: 3, label: 'TR3' }, { at: 4, label: 'TR4' }, { at: 7, label: 'TR5' }]} />
          <p className="font-semibold">{r.advice}</p>
        </ResultBox>
        <div className="card">
          <div className="mb-2 flex gap-1" role="img" aria-label={`TI-RADS level ${r.level} of 5`}>
            {[1, 2, 3, 4, 5].map((l) => (
              <div key={l} className={cx('flex-1 rounded-md py-1 text-center text-xs font-bold text-white transition-opacity', TR_COLORS[l], l === r.level ? 'opacity-100 ring-2 ring-slate-900 ring-offset-1 dark:ring-white dark:ring-offset-slate-900' : 'opacity-30')}>
                TR{l}
              </div>
            ))}
          </div>
          {r.fnaAt != null && r.followAt != null && (
            <div className="mt-4">
              <div className="label">Size thresholds for {r.label.split(' ')[0]}</div>
              <div className="relative h-6 overflow-hidden rounded-full bg-emerald-200 dark:bg-emerald-900/60" role="img" aria-label={`Follow-up from ${r.followAt} cm, FNA from ${r.fnaAt} cm`}>
                <div className="absolute inset-y-0 bg-amber-300 dark:bg-amber-700" style={{ left: pct(r.followAt), right: 0 }} />
                <div className="absolute inset-y-0 bg-rose-400 dark:bg-rose-700" style={{ left: pct(r.fnaAt), right: 0 }} />
                {f.sizeCm != null && <div className="absolute inset-y-0 w-1 -translate-x-1/2 bg-slate-950 dark:bg-white" style={{ left: pct(f.sizeCm) }} />}
              </div>
              <div className="mt-1 flex justify-between text-[0.7rem] text-slate-500">
                <span>0 cm</span>
                <span>nothing · follow ≥ {r.followAt} · FNA ≥ {r.fnaAt}</span>
                <span>{maxCm}+ cm</span>
              </div>
            </div>
          )}
          <p className="mt-3 text-xs text-slate-500">
            Applies to nodules found on ultrasound with a normal or high TSH. A low TSH means radionuclide scan first — hot nodules rarely need FNA. <Cite ids={['tirads2017']} />
          </p>
        </div>
      </div>
    </div>
  );
}

export function MethimazoleStartTool() {
  const [ft4, setFt4] = useState<number | null>(3.2);
  const [uln, setUln] = useState<number | null>(1.8);
  const r = ft4 != null && uln != null && uln > 0 ? methimazoleStart(ft4, uln) : null;
  return (
    <Card title="Methimazole starting dose">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Free T4" value={ft4} onChange={setFt4} unit="ng/dL" step={0.1} />
        <NumberField label="FT4 upper limit" value={uln} onChange={setUln} unit="ng/dL" step={0.1} />
      </div>
      {r && (
        <div className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <p>
            FT4 is <span className="font-bold tabular-nums">{fmt(r.ratio, 1)}×</span> the upper limit
          </p>
          <p className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">{r.dose}</p>
          <BulletList
            items={[
              'Add a β-blocker for symptoms. Recheck FT4 and T3 2–6 weeks after starting, then taper as they normalise.',
              'Warn: fever, sore throat or mouth ulcers → stop and get a white-cell count (agranulocytosis); jaundice or dark urine → stop (hepatotoxicity).',
              'Continue 12–18 months, then stop if TSH and TRAb are normal; long-term low-dose methimazole is a reasonable alternative.',
            ]}
          />
          <Cite ids={['ata2016', 'eta2018']} />
        </div>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Myxoedema coma: IV levothyroxine dosing                              */
/* ------------------------------------------------------------------ */

export function MyxoedemaDoseTool() {
  const [weight, setWeight] = useState<number | null>(60);
  const [frail, setFrail] = useState(true);
  const daily = weight != null ? Math.round((1.6 * weight * 0.75) / 5) * 5 : null;
  return (
    <Card title="IV levothyroxine for myxoedema coma">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Weight" value={weight} onChange={setWeight} unit="kg" min={20} max={250} />
        <div className="flex items-end">
          <Toggle label="Older, small, coronary disease or arrhythmia" checked={frail} onChange={setFrail} />
        </div>
      </div>
      {daily != null && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="text-xs font-semibold text-slate-500 uppercase">Loading dose</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">{frail ? '200 µg' : '300–400 µg'}</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">IV once, after hydrocortisone</div>
          </div>
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="text-xs font-semibold text-slate-500 uppercase">Then daily IV</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">≈ {daily} µg</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">1.6 µg/kg × 0.75 (IV bioequivalence) until oral intake is reliable</div>
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-slate-500">
        Optional IV liothyronine 5–20 µg, then 2.5–10 µg every 8 h (lower end if older or cardiac). <Cite ids={['ata2014']} />
      </p>
    </Card>
  );
}
