import { useCallback, useMemo, useState } from 'react';
import { caCrClearanceRatio, correctedCalcium, DEFAULT_CA_PTH_RANGES, interpretCaCrRatio, interpretCaPth, phptSurgeryIndications, type CaPthZone } from '../../lib/clinical/calcium';
import { BulletList, Card, Cite, fmt, NumberField, ResultBox, Segmented, Toggle } from '../ui/primitives';
import { LabMap, type Zone } from '../viz/LabMap';

const CA_ZONES: Record<CaPthZone, Zone> = {
  'pth-mediated-hypercalcemia': { label: 'PTH-mediated ↑Ca', fill: 'rgba(244,63,94,0.34)' },
  'pth-independent-hypercalcemia': { label: 'PTH-independent ↑Ca', fill: 'rgba(249,115,22,0.32)' },
  'secondary-hpt-or-ncphpt': { label: 'Secondary HPT?', fill: 'rgba(234,179,8,0.3)' },
  hypoparathyroidism: { label: 'Hypoparathyroidism', fill: 'rgba(99,102,241,0.32)' },
  'secondary-hpt-hypocalcemia': { label: '↓Ca, PTH ↑ (2° HPT)', fill: 'rgba(14,165,233,0.32)' },
  normal: { label: 'Normal', fill: 'rgba(16,185,129,0.28)' },
  'low-pth-normocalcemia': { label: 'Low PTH', fill: 'rgba(148,163,184,0.3)' },
};

export function CaPthMapTool() {
  const [ca, setCa] = useState<number | null>(11.1);
  const [pth, setPth] = useState<number | null>(48);
  const r = DEFAULT_CA_PTH_RANGES;
  const classify = useCallback((x: number, y: number) => interpretCaPth(x, y, r).zone, [r]);
  const zones = useMemo(() => CA_ZONES, []);
  const res = ca != null && pth != null ? interpretCaPth(ca, pth) : null;
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="card">
        <LabMap
          title="Calcium versus PTH"
          xLabel="Calcium (mg/dL)"
          yLabel="PTH (pg/mL, log)"
          xDomain={[6, 15]}
          yDomain={[3, 600]}
          yLog
          xTicks={[6, 7, 8, 9, 10, 11, 12, 13, 14, 15]}
          yTicks={[5, 10, 20, 50, 100, 200, 500]}
          classify={classify}
          zones={zones}
          point={{ x: ca ?? 9.5, y: pth ?? 40 }}
          onChange={(x, y) => {
            setCa(x);
            setPth(y);
          }}
          refLines={{ x: [r.caLow, r.caHigh], y: [r.pthInappropriate, r.pthHigh] }}
        />
      </div>
      <div className="space-y-4">
        <div className="card grid grid-cols-2 gap-3">
          <NumberField label="Calcium" value={ca} onChange={setCa} unit="mg/dL" hint="Ionised Ca if albumin abnormal" />
          <NumberField label="Intact PTH" value={pth} onChange={setPth} unit="pg/mL" />
        </div>
        {res && (
          <ResultBox tone={res.tone} title={res.title}>
            <BulletList items={res.causes} />
            <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Next</div>
            <BulletList items={res.next} />
          </ResultBox>
        )}
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Dashed lines: calcium 8.5–10.2 mg/dL, PTH 20 (inappropriate in hypercalcaemia) and 65 pg/mL. A “normal” PTH with high calcium is still PTH-mediated. <Cite ids={['bilezikian2022']} />
        </p>
      </div>
    </div>
  );
}

export function PhptTool() {
  const [age, setAge] = useState<number | null>(64);
  const [sex, setSex] = useState<'female' | 'male'>('female');
  const [above, setAbove] = useState<number | null>(0.6);
  const [t, setT] = useState<number | null>(-2.6);
  const [vfx, setVfx] = useState(false);
  const [egfr, setEgfr] = useState<number | null>(72);
  const [uca, setUca] = useState<number | null>(210);
  const [stones, setStones] = useState(false);
  const met = age != null && above != null ? phptSurgeryIndications({ age, sex, calciumAboveUln: above, lowestTScore: t, vertebralFracture: vfx, egfr, urineCalcium24h: uca, stonesOrNephrocalcinosis: stones }) : [];
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Asymptomatic PHPT: is surgery indicated?">
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Age" value={age} onChange={setAge} unit="y" />
          <Segmented
            label="Sex"
            size="sm"
            value={sex}
            onChange={setSex}
            options={[
              { value: 'female', label: 'Female' },
              { value: 'male', label: 'Male' },
            ]}
          />
          <NumberField label="Calcium above ULN" value={above} onChange={setAbove} unit="mg/dL" />
          <NumberField label="Lowest T-score" value={t} onChange={setT} step={0.1} hint="spine, hip, FN, 1/3 radius" />
          <NumberField label="eGFR" value={egfr} onChange={setEgfr} unit="mL/min" />
          <NumberField label="24-h urine calcium" value={uca} onChange={setUca} unit="mg/day" />
          <Toggle label="Vertebral fracture" checked={vfx} onChange={setVfx} />
          <Toggle label={'Stones / nephro\u00adcalcinosis'} checked={stones} onChange={setStones} />
        </div>
      </Card>
      <div className="space-y-4">
        <ResultBox tone={met.length ? 'danger' : 'ok'} title={met.length ? `Parathyroidectomy indicated (${met.length} criterion${met.length > 1 ? 'a' : ''})` : 'No guideline criterion met'}>
          {met.length > 0 ? <BulletList items={met} /> : <p>Surgery remains appropriate if the patient prefers it and there is no contraindication. Otherwise monitor: calcium and eGFR yearly, DXA every 1–2 years, imaging if stones are suspected.</p>}
        </ResultBox>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Symptomatic disease (stones, fractures, overt hypercalcaemic symptoms) is always an indication. No surgical criteria exist for normocalcaemic PHPT. <Cite ids={['bilezikian2022']} />
        </p>
      </div>
    </div>
  );
}

export function CaCrTool() {
  const [uCa, setUCa] = useState<number | null>(6);
  const [sCa, setSCa] = useState<number | null>(11);
  const [uCr, setUCr] = useState<number | null>(90);
  const [sCr, setSCr] = useState<number | null>(0.9);
  const r = uCa != null && sCa != null && uCr != null && sCr != null && sCa > 0 && uCr > 0 ? caCrClearanceRatio(uCa, sCa, uCr, sCr) : null;
  const i = r != null ? interpretCaCrRatio(r) : null;
  return (
    <Card title="Calcium/creatinine clearance ratio (FHH vs PHPT)">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Urine calcium" value={uCa} onChange={setUCa} unit="mg/dL" />
        <NumberField label="Serum calcium" value={sCa} onChange={setSCa} unit="mg/dL" />
        <NumberField label="Urine creatinine" value={uCr} onChange={setUCr} unit="mg/dL" />
        <NumberField label="Serum creatinine" value={sCr} onChange={setSCr} unit="mg/dL" />
      </div>
      {r != null && i && (
        <div className="mt-4">
          <ResultBox tone={i.band === 'fhh' ? 'warn' : i.band === 'grey' ? 'info' : 'ok'} title={`Ratio ${fmt(r, 4)}`}>
            <p>{i.text}</p>
          </ResultBox>
        </div>
      )}
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">(urine Ca × serum Cr) ÷ (serum Ca × urine Cr), from a 24-h collection. Units cancel if each pair matches.</p>
    </Card>
  );
}

export function CorrectedCaTool() {
  const [ca, setCa] = useState<number | null>(7.9);
  const [alb, setAlb] = useState<number | null>(2.4);
  const c = ca != null && alb != null ? correctedCalcium(ca, alb) : null;
  return (
    <Card title="Albumin-“corrected” calcium">
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Total calcium" value={ca} onChange={setCa} unit="mg/dL" />
        <NumberField label="Albumin" value={alb} onChange={setAlb} unit="g/dL" />
      </div>
      {c != null && (
        <div className="mt-4">
          <ResultBox tone="warn" title={`Corrected ≈ ${fmt(c, 1)} mg/dL (${fmt(c / 4.008, 2)} mmol/L)`}>
            <p>Payne formula: Ca + 0.8 × (4 − albumin). It misclassifies calcium status often, especially in critical illness, CKD and hypoalbuminaemia — measure ionised calcium when it matters.</p>
            <Cite ids={['kenny2021']} />
          </ResultBox>
        </div>
      )}
    </Card>
  );
}

export function AcuteHypocalcemiaTool() {
  const [weight, setWeight] = useState<number | null>(70);
  return (
    <Card title="IV calcium for severe or symptomatic hypocalcaemia">
      <NumberField label="Weight" value={weight} onChange={setWeight} unit="kg" />
      <div className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-900 dark:bg-rose-950/30">
          <div className="font-bold text-rose-800 dark:text-rose-200">1 · Bolus</div>
          10–20 mL 10% calcium gluconate (1–2 g = 93–186 mg elemental Ca) in 50–100 mL 5% dextrose over 10 min with ECG monitoring; repeat until symptoms settle.
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/30">
          <div className="font-bold text-amber-900 dark:text-amber-200">2 · Infusion</div>
          100 mL 10% calcium gluconate (≈ 930 mg elemental Ca) in 1 L 0.9% saline or 5% dextrose at 50–100 mL/h (≈ 42–85 mg elemental Ca/h
          {weight != null && weight > 0 && <>; ≈ {fmt(42 / weight, 2)}–{fmt(85 / weight, 2)} mg/kg/h for this patient</>}). Titrate to low-normal calcium.
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 dark:border-sky-900 dark:bg-sky-950/30">
          <div className="font-bold text-sky-900 dark:text-sky-200">3 · Fix the cause</div>
          Check magnesium: if low give IV magnesium (e.g. 24 mmol over 24 h) — calcium will not normalise until Mg is replete. Hypoparathyroidism: start calcitriol 0.25–0.5 µg/day plus oral calcium. Vitamin D deficiency: load cholecalciferol.
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">Calcium chloride contains 3× more elemental calcium per mL and is a vesicant — central line only. Avoid mixing calcium with bicarbonate or phosphate. <Cite ids={['turner2016']} /></p>
      </div>
    </Card>
  );
}
