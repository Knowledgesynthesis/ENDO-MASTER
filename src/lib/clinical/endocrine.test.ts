import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { bwps, bwpsHeartRatePoints, bwpsTemperaturePoints, interpretTft, jta, levothyroxineStart, methimazoleStart, tirads, tiradsLevel, tiradsPoints, type TiradsInput } from './thyroid';
import { assessGlucocorticoidExposure, fromPrednisoneEquivalent, interpretCosyntropin, interpretRecoveryCortisol, toPrednisoneEquivalent, triageIncidentaloma, STEROIDS } from './adrenal';
import { caCrClearanceRatio, correctedCalcium, interpretCaCrRatio, interpretCaPth, phptSurgeryIndications } from './calcium';
import { adrogueMadias, correctionLimits, freeWaterDeficit, furstRatio, predictedSodiumChange, salineWaterRetained, totalBodyWater, trackCorrection, volumeForRise, waterBalance, INFUSATES } from './sodium';
import { hypoglycemiaLevel, interpretHypoPanel, type HypoPanelInput } from './hypoglycemia';
import { ANALYTES, fromSi, toSi } from './units';

describe('Burch–Wartofsky point scale', () => {
  it('temperature bands (°F and °C)', () => {
    expect(bwpsTemperaturePoints(98.9, 'F')).toBe(0);
    expect(bwpsTemperaturePoints(99, 'F')).toBe(5);
    expect(bwpsTemperaturePoints(101.5, 'F')).toBe(15);
    expect(bwpsTemperaturePoints(104, 'F')).toBe(30);
    expect(bwpsTemperaturePoints(37.1, 'C')).toBe(0);
    expect(bwpsTemperaturePoints(37.2, 'C')).toBe(5);
    expect(bwpsTemperaturePoints(38.9, 'C')).toBe(20);
    expect(bwpsTemperaturePoints(40.2, 'C')).toBe(30);
  });
  it('heart-rate bands', () => {
    expect(bwpsHeartRatePoints(98)).toBe(0);
    expect(bwpsHeartRatePoints(99)).toBe(5);
    expect(bwpsHeartRatePoints(119)).toBe(10);
    expect(bwpsHeartRatePoints(140)).toBe(25);
  });
  it('totals and bands', () => {
    const r = bwps({ temp: 39.0, tempUnit: 'C', cns: 'moderate', gi: 'moderate', hr: 142, chf: 'mild', af: true, precipitant: true });
    expect(r.total).toBe(20 + 20 + 10 + 25 + 5 + 10 + 10);
    expect(r.band).toBe('storm');
    expect(bwps({ temp: 37, tempUnit: 'C', cns: 'absent', gi: 'absent', hr: 125, chf: 'absent', af: true, precipitant: false }).band).toBe('impending');
    expect(bwps({ temp: 37, tempUnit: 'C', cns: 'absent', gi: 'absent', hr: 100, chf: 'absent', af: false, precipitant: false }).band).toBe('unlikely');
  });
  it('score is bounded 0–140 and monotonic in heart rate', () => {
    fc.assert(
      fc.property(fc.double({ min: 34, max: 43, noNaN: true }), fc.integer({ min: 30, max: 220 }), fc.integer({ min: 0, max: 40 }), (t, hr, dhr) => {
        const a = bwps({ temp: t, tempUnit: 'C', cns: 'absent', gi: 'absent', hr, chf: 'absent', af: false, precipitant: false });
        const b = bwps({ temp: t, tempUnit: 'C', cns: 'absent', gi: 'absent', hr: hr + dhr, chf: 'absent', af: false, precipitant: false });
        expect(a.total).toBeGreaterThanOrEqual(0);
        expect(a.total).toBeLessThanOrEqual(140);
        expect(b.total).toBeGreaterThanOrEqual(a.total);
      }),
    );
  });
});

describe('JTA criteria', () => {
  const none = { thyrotoxicosis: true, hormonesUnavailable: false, cns: false, fever: false, tachycardia: false, chf: false, giHepatic: false };
  it('TS1 / TS2 / not met', () => {
    expect(jta({ ...none, cns: true, fever: true }).category).toBe('TS1');
    expect(jta({ ...none, fever: true, tachycardia: true, giHepatic: true }).category).toBe('TS1');
    expect(jta({ ...none, fever: true, tachycardia: true }).category).toBe('TS2');
    expect(jta({ ...none, cns: true }).category).toBe('not-met');
    expect(jta({ ...none, thyrotoxicosis: false, cns: true, fever: true }).category).toBe('not-met');
    expect(jta({ ...none, thyrotoxicosis: false, hormonesUnavailable: true, cns: true, fever: true }).category).toBe('TS2');
  });
});

describe('TSH/FT4 patterns', () => {
  it('maps each quadrant', () => {
    expect(interpretTft(25, 0.5).pattern).toBe('primary-hypo');
    expect(interpretTft(7, 1.1).pattern).toBe('subclinical-hypo');
    expect(interpretTft(0.01, 3.5).pattern).toBe('overt-hyper');
    expect(interpretTft(0.05, 1.4).pattern).toBe('subclinical-hyper');
    expect(interpretTft(0.05, 1.4, 'high').pattern).toBe('t3-toxicosis');
    expect(interpretTft(1.0, 0.5).pattern).toBe('central-or-nti');
    expect(interpretTft(0.1, 0.5).pattern).toBe('central-or-nti');
    expect(interpretTft(2.5, 2.4).pattern).toBe('inappropriate-tsh');
    expect(interpretTft(6, 2.4).pattern).toBe('inappropriate-tsh');
    expect(interpretTft(1.5, 1.2).pattern).toBe('euthyroid');
  });
  it('is total over the plane', () => {
    fc.assert(
      fc.property(fc.double({ min: 0.001, max: 200, noNaN: true }), fc.double({ min: 0.05, max: 8, noNaN: true }), (tsh, ft4) => {
        expect(interpretTft(tsh, ft4).title.length).toBeGreaterThan(0);
      }),
    );
  });
  it('levothyroxine start', () => {
    expect(levothyroxineStart(70, false).dose).toBe(112.5);
    expect(levothyroxineStart(70, true).dose).toBe(25);
  });
});

describe('adrenal', () => {
  it('assay-specific cosyntropin cutoffs', () => {
    const common = { oralEstrogen: false, lowBindingProtein: false, recentPituitaryInsult: false };
    expect(interpretCosyntropin({ ...common, peakUgdl: 16, assay: 'legacy' }).pass).toBe(false);
    expect(interpretCosyntropin({ ...common, peakUgdl: 16, assay: 'elecsys-ii' }).pass).toBe(true);
    expect(interpretCosyntropin({ ...common, peakUgdl: 14.7, assay: 'access' }).pass).toBe(false);
    expect(interpretCosyntropin({ ...common, peakUgdl: 14.5, assay: 'lcmsms' }).pass).toBe(true);
    expect(interpretCosyntropin({ ...common, peakUgdl: 19, assay: 'legacy', recentPituitaryInsult: true }).caveats.join(' ')).toMatch(/does NOT exclude/);
  });
  it('glucocorticoid equivalence round-trips', () => {
    expect(toPrednisoneEquivalent('hydrocortisone', 20)).toBe(5);
    expect(toPrednisoneEquivalent('dexamethasone', 4)).toBe(40);
    expect(fromPrednisoneEquivalent('methylprednisolone', 40)).toBe(32);
    fc.assert(
      fc.property(fc.constantFrom(...(Object.keys(STEROIDS) as (keyof typeof STEROIDS)[])), fc.double({ min: 0.1, max: 1000, noNaN: true }), (drug, mg) => {
        expect(fromPrednisoneEquivalent(drug, toPrednisoneEquivalent(drug, mg))).toBeCloseTo(mg, 6);
      }),
    );
  });
  it('GI-AI exposure rules', () => {
    expect(assessGlucocorticoidExposure('prednisone', 40, 2).risk).toBe('low');
    expect(assessGlucocorticoidExposure('prednisone', 20, 6).risk).toBe('likely');
    expect(assessGlucocorticoidExposure('prednisone', 5, 8).risk).toBe('low');
    expect(assessGlucocorticoidExposure('dexamethasone', 4, 8).advice.join(' ')).toMatch(/Switch dexamethasone/);
  });
  it('morning cortisol recovery bands (R2.7)', () => {
    expect(interpretRecoveryCortisol(10.1).band).toBe('recovered');
    expect(interpretRecoveryCortisol(10).band).toBe('indeterminate');
    expect(interpretRecoveryCortisol(5).band).toBe('indeterminate');
    expect(interpretRecoveryCortisol(4.9).band).toBe('suppressed');
  });
  it('incidentaloma imaging triage', () => {
    expect(triageIncidentaloma({ unenhancedHu: 8, sizeCm: 5, homogeneous: true }).risk).toBe('benign');
    expect(triageIncidentaloma({ unenhancedHu: 35, sizeCm: 5.5, homogeneous: false }).risk).toBe('high');
    expect(triageIncidentaloma({ unenhancedHu: 15, sizeCm: 2, homogeneous: true }).risk).toBe('indeterminate');
    expect(triageIncidentaloma({ unenhancedHu: 25, sizeCm: 3, homogeneous: true }).risk).toBe('indeterminate');
  });
});

describe('calcium', () => {
  it('corrected calcium and Ca/Cr clearance ratio', () => {
    expect(correctedCalcium(8.0, 2.0)).toBeCloseTo(9.6, 6);
    const r = caCrClearanceRatio(5, 11, 80, 1); // mg/dL units
    expect(r).toBeCloseTo((5 * 1) / (11 * 80), 6);
    expect(interpretCaCrRatio(0.005).band).toBe('fhh');
    expect(interpretCaCrRatio(0.015).band).toBe('grey');
    expect(interpretCaCrRatio(0.03).band).toBe('phpt');
  });
  it('Ca–PTH zones, incl. inappropriately normal PTH', () => {
    expect(interpretCaPth(11.2, 45).zone).toBe('pth-mediated-hypercalcemia');
    expect(interpretCaPth(11.2, 22).zone).toBe('pth-mediated-hypercalcemia');
    expect(interpretCaPth(13.5, 8).zone).toBe('pth-independent-hypercalcemia');
    expect(interpretCaPth(7.2, 10).zone).toBe('hypoparathyroidism');
    expect(interpretCaPth(7.2, 40).zone).toBe('hypoparathyroidism');
    expect(interpretCaPth(7.8, 140).zone).toBe('secondary-hpt-hypocalcemia');
    expect(interpretCaPth(9.4, 110).zone).toBe('secondary-hpt-or-ncphpt');
    expect(interpretCaPth(9.4, 40).zone).toBe('normal');
  });
  it('PHPT surgical criteria (2022 workshop)', () => {
    const none = { age: 62, sex: 'female' as const, calciumAboveUln: 0.6, lowestTScore: -1.8, vertebralFracture: false, egfr: 75, urineCalcium24h: 220, stonesOrNephrocalcinosis: false };
    expect(phptSurgeryIndications(none)).toHaveLength(0);
    expect(phptSurgeryIndications({ ...none, urineCalcium24h: 260 })).toHaveLength(1);
    expect(phptSurgeryIndications({ ...none, sex: 'male', urineCalcium24h: 260 })).toHaveLength(0);
    expect(phptSurgeryIndications({ ...none, age: 49 })).toHaveLength(1);
    expect(phptSurgeryIndications({ ...none, calciumAboveUln: 1.0 })).toHaveLength(0);
    expect(phptSurgeryIndications({ ...none, calciumAboveUln: 1.1, lowestTScore: -2.5, egfr: 59 })).toHaveLength(3);
  });
});

describe('sodium', () => {
  it('total body water', () => {
    expect(totalBodyWater(70, 'male', false)).toBe(42);
    expect(totalBodyWater(70, 'female', true)).toBeCloseTo(31.5, 6);
  });
  it('Adrogué–Madias for 1 L of 3% saline', () => {
    expect(adrogueMadias(110, INFUSATES[0], 35)).toBeCloseTo(403 / 36, 6);
    expect(predictedSodiumChange(110, INFUSATES[0], 1, 35)).toBeCloseTo(403 / 36, 6);
  });
  it('volume for a target rise inverts the prediction', () => {
    fc.assert(
      fc.property(fc.double({ min: 100, max: 134, noNaN: true }), fc.double({ min: 0.5, max: 10, noNaN: true }), fc.double({ min: 15, max: 60, noNaN: true }), (na, rise, tbw) => {
        const v = volumeForRise(na, INFUSATES[0], rise, tbw);
        expect(v).not.toBeNull();
        expect(predictedSodiumChange(na, INFUSATES[0], v!, tbw)).toBeCloseTo(rise, 6);
      }),
    );
    expect(volumeForRise(130, INFUSATES.find((i) => i.id === 'd5w')!, 4, 40)).toBeNull();
  });
  it('limits and helpers', () => {
    expect(correctionLimits(true).limit24h).toBe(8);
    expect(correctionLimits(false).limit24h).toBe(10);
    expect(freeWaterDeficit(154, 35)).toBeCloseTo(3.5, 6);
    expect(freeWaterDeficit(130, 35)).toBe(0);
    expect(furstRatio(120, 40, 125).advice).toMatch(/will not work/);
  });
});

describe('water balance and correction tracking', () => {
  it('solute sets the ceiling on urine volume (Berl 2008)', () => {
    // Typical diet, no ADH: 900 mOsm / 50 = 18 L — 3 L of intake is easily cleared.
    const healthy = waterBalance({ solute: 900, urineOsm: 50, adhFixed: false, intakeL: 3, serumNa: 140, tbw: 30 });
    expect(healthy.capacityL).toBeCloseTo(18, 6);
    expect(healthy.netL).toBeCloseTo(0, 6);
    expect(healthy.naAfter).toBeCloseTo(140, 6);
    // Tea and toast: 250 mOsm / 50 = 5 L; 6 L intake leaves 0.5 L retained.
    const tea = waterBalance({ solute: 250, urineOsm: 50, adhFixed: false, intakeL: 6, serumNa: 135, tbw: 30 });
    expect(tea.capacityL).toBeCloseTo(5, 6);
    expect(tea.netL).toBeCloseTo(0.5, 6);
    expect(tea.naAfter).toBeLessThan(135);
  });
  it('SIAD: urine volume is fixed by solute ÷ urine osmolality; urea adds urine', () => {
    const siad = waterBalance({ solute: 900, urineOsm: 500, adhFixed: true, intakeL: 3, serumNa: 128, tbw: 30 });
    expect(siad.urineL).toBeCloseTo(1.8, 6);
    expect(siad.netL).toBeCloseTo(0.7, 6);
    const urea = waterBalance({ solute: 1400, urineOsm: 500, adhFixed: true, intakeL: 3, serumNa: 128, tbw: 30 });
    expect(urea.urineL).toBeCloseTo(2.8, 6);
    expect(urea.naAfter).toBeGreaterThan(128);
  });
  it('0.9% saline retains free water once urine osmolality exceeds 308', () => {
    expect(salineWaterRetained(616)).toBeCloseTo(0.5, 6);
    expect(salineWaterRetained(308)).toBeCloseTo(0, 6);
    expect(salineWaterRetained(200)).toBeLessThan(0);
  });
  it('standard risk: 10 in 24 h, 18 in 48 h', () => {
    expect(trackCorrection(110, [{ h: 6, na: 115 }], false).status).toBe('ok');
    expect(trackCorrection(110, [{ h: 12, na: 118 }], false).status).toBe('watch');
    expect(trackCorrection(110, [{ h: 20, na: 121 }], false).status).toBe('over');
    expect(trackCorrection(110, [{ h: 24, na: 118 }, { h: 40, na: 126 }], false).status).toBe('watch');
    expect(trackCorrection(110, [{ h: 24, na: 118 }, { h: 40, na: 129 }], false).status).toBe('over');
    expect(trackCorrection(110, [{ h: 24, na: 112 }], false).status).toBe('slow');
    expect(trackCorrection(110, [{ h: 6, na: 108 }], false).status).toBe('falling');
  });
  it('high risk: 8 in any 24-h window', () => {
    expect(trackCorrection(106, [{ h: 10, na: 112 }], true).status).toBe('watch');
    expect(trackCorrection(106, [{ h: 20, na: 115 }], true).status).toBe('over');
    // 6 by 24 h is fine, but +9 between hours 24 and 40 breaches the window rule.
    expect(trackCorrection(106, [{ h: 24, na: 112 }, { h: 40, na: 121 }], true).status).toBe('over');
  });
  it('projects the 24-h rise from the average rate', () => {
    const t = trackCorrection(110, [{ h: 6, na: 114 }], false);
    expect(t.projected24).toBeCloseTo(16, 6);
    expect(trackCorrection(110, [{ h: 30, na: 118 }], false).projected24).toBeNull();
  });
  it('never throws and flags any breach', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 130 }),
        fc.array(fc.record({ h: fc.integer({ min: 1, max: 48 }), na: fc.integer({ min: 95, max: 150 }) }), { maxLength: 8 }),
        fc.boolean(),
        (base, pts, high) => {
          const t = trackCorrection(base, pts, high);
          expect(['ok', 'slow', 'watch', 'over', 'falling']).toContain(t.status);
          const day = high ? 8 : 10;
          const breach = pts.some((p) => p.na - base > (p.h <= 24 ? day : high ? 16 : 18));
          if (breach) expect(t.status).toBe('over');
        },
      ),
    );
  });
});

describe('hypoglycaemia panel', () => {
  const p: HypoPanelInput = { glucose: 45, insulin: 12, cPeptide: 1.8, proinsulin: 22, bohb: 0.3, glucagonRise: 40, secretagogueScreen: 'negative', insulinAntibodies: 'negative' };
  it('patterns', () => {
    expect(interpretHypoPanel({ ...p, glucose: 60 }).mechanism).toBe('not-diagnostic');
    expect(interpretHypoPanel(p).mechanism).toBe('endogenous-hyperinsulinism');
    expect(interpretHypoPanel({ ...p, secretagogueScreen: 'not-done' }).mechanism).toBe('indeterminate');
    expect(interpretHypoPanel({ ...p, secretagogueScreen: 'positive' }).mechanism).toBe('secretagogue');
    expect(interpretHypoPanel({ ...p, insulin: 80, cPeptide: 0.1, proinsulin: 2 }).mechanism).toBe('exogenous-insulin');
    expect(interpretHypoPanel({ ...p, insulinAntibodies: 'positive', insulin: 400 }).mechanism).toBe('insulin-autoimmune');
    expect(interpretHypoPanel({ ...p, insulin: 1, cPeptide: 0.1, proinsulin: 1, bohb: 0.4 }).mechanism).toBe('igf-mediated');
    expect(interpretHypoPanel({ ...p, insulin: 1, cPeptide: 0.1, proinsulin: 1, bohb: 4.2, glucagonRise: 10 }).mechanism).toBe('non-insulin-mediated');
  });
  it('ADA levels', () => {
    expect(hypoglycemiaLevel(69, false)).toBe(1);
    expect(hypoglycemiaLevel(54, false)).toBe(1);
    expect(hypoglycemiaLevel(53, false)).toBe(2);
    expect(hypoglycemiaLevel(120, true)).toBe(3);
    expect(hypoglycemiaLevel(70, false)).toBe(0);
  });
});

describe('unit conversions', () => {
  it('round-trip for every analyte', () => {
    for (const a of ANALYTES) {
      fc.assert(
        fc.property(fc.double({ min: 0.01, max: 5000, noNaN: true }), (v) => {
          expect(fromSi(a, toSi(a, v))).toBeCloseTo(v, 6);
        }),
        { numRuns: 50 },
      );
    }
  });
  it('known anchors', () => {
    const get = (id: string) => ANALYTES.find((a) => a.id === id)!;
    expect(toSi(get('glucose'), 180)).toBeCloseTo(10, 6);
    expect(toSi(get('cortisol'), 18)).toBeCloseTo(496.6, 1);
    expect(toSi(get('hba1c'), 7)).toBeCloseTo(53, 0);
    expect(toSi(get('calcium'), 10)).toBeCloseTo(2.495, 3);
  });
});

describe('ACR TI-RADS', () => {
  const base: TiradsInput = { composition: 'solid', echogenicity: 'hypo', shape: 'wider', margin: 'smooth', macrocalcification: false, rimCalcification: false, punctateFoci: false, sizeCm: 1.3 };
  it('scores the question example as TR4 (4 points) and follows a 1.3-cm nodule', () => {
    const r = tirads(base);
    expect(r.points).toBe(4);
    expect(r.level).toBe(4);
    expect(r.action).toBe('follow');
  });
  it('FNA thresholds per level', () => {
    expect(tirads({ ...base, sizeCm: 1.5 }).action).toBe('fna');
    expect(tirads({ ...base, sizeCm: 0.9 }).action).toBe('none');
    const tr5 = { ...base, shape: 'taller' as const }; // 7 points
    expect(tirads(tr5).level).toBe(5);
    expect(tirads({ ...tr5, sizeCm: 1.0 }).action).toBe('fna');
    expect(tirads({ ...tr5, sizeCm: 0.5 }).action).toBe('follow');
    const tr3 = { ...base, echogenicity: 'iso' as const }; // 3 points
    expect(tirads(tr3).level).toBe(3);
    expect(tirads({ ...tr3, sizeCm: 2.4 }).action).toBe('follow');
    expect(tirads({ ...tr3, sizeCm: 2.5 }).action).toBe('fna');
  });
  it('spongiform nodules score 0 regardless of other features', () => {
    expect(tiradsPoints({ ...base, composition: 'spongiform', punctateFoci: true, shape: 'taller' })).toBe(0);
    expect(tirads({ ...base, composition: 'spongiform', sizeCm: 4 }).action).toBe('none');
  });
  it('echogenic foci are additive; maximum score is 17', () => {
    expect(tiradsPoints({ ...base, macrocalcification: true, rimCalcification: true, punctateFoci: true })).toBe(10);
    expect(tiradsPoints({ composition: 'solid', echogenicity: 'very-hypo', shape: 'taller', margin: 'ete', macrocalcification: true, rimCalcification: true, punctateFoci: true })).toBe(17);
  });
  it('level boundaries', () => {
    expect([0, 1, 2, 3, 4, 6, 7, 17].map(tiradsLevel)).toEqual([1, 1, 2, 3, 4, 4, 5, 5]);
  });
  it('level is monotonic in points', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 30 }), (p) => tiradsLevel(p) <= tiradsLevel(p + 1)));
  });
});

describe('methimazole starting dose', () => {
  it('bands by FT4 multiple of the upper limit', () => {
    expect(methimazoleStart(2.2, 1.8).dose).toBe('5–10 mg/day');
    expect(methimazoleStart(3.0, 1.8).dose).toBe('10–20 mg/day');
    expect(methimazoleStart(4.0, 1.8).dose).toMatch(/^30–40/);
  });
});
