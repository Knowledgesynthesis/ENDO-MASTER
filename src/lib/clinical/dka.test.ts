import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { classifyCrisis, dkaResolved, dkaSeverity, hhsResolved, initialPlan, potassiumAction, transitionTdd, type CrisisInput } from './dka';
import { anionGap, albuminCorrectedAnionGap, calculatedOsmolality, correctedSodium, deltaRatio, effectiveOsmolality, interpretDeltaRatio, respiratoryCompensation, wintersExpectedPco2 } from './acidbase';

const base: CrisisInput = { glucose: 450, knownDiabetes: true, bohb: 5, ph: 7.15, hco3: 12, na: 132, bun: 28, mental: 'alert' };

describe('2024 consensus DKA/HHS classification', () => {
  it('classic DKA (moderate)', () => {
    const r = classifyCrisis(base);
    expect(r.diagnosis).toBe('dka');
    expect(r.severity).toBe('moderate');
    expect(r.levelOfCare).toMatch(/Step-down/);
  });

  it('known diabetes satisfies "D" even with glucose < 200 → euglycaemic DKA', () => {
    const r = classifyCrisis({ ...base, glucose: 160 });
    expect(r.d).toBe(true);
    expect(r.diagnosis).toBe('euglycemic-dka');
  });

  it('glucose ≥ 200 satisfies "D" without known diabetes (new-onset)', () => {
    expect(classifyCrisis({ ...base, knownDiabetes: false, glucose: 200 }).diagnosis).toBe('dka');
    expect(classifyCrisis({ ...base, knownDiabetes: false, glucose: 199 }).diagnosis).toBe('ketoacidosis-without-d');
  });

  it('ketone threshold is β-OHB ≥ 3.0 mmol/L; urine 2+ is the fallback', () => {
    expect(classifyCrisis({ ...base, bohb: 3.0 }).k).toBe(true);
    expect(classifyCrisis({ ...base, bohb: 2.9 }).k).toBe(false);
    expect(classifyCrisis({ ...base, bohb: null, urineKetones: '2+' }).k).toBe(true);
    expect(classifyCrisis({ ...base, bohb: null, urineKetones: '1+' }).k).toBe(false);
    expect(classifyCrisis({ ...base, bohb: null, urineKetones: null }).diagnosis).toBe('incomplete');
  });

  it('acidosis is pH < 7.3 and/or HCO3 < 18', () => {
    expect(classifyCrisis({ ...base, ph: 7.3, hco3: 18 }).a).toBe(false);
    expect(classifyCrisis({ ...base, ph: 7.29, hco3: 20 }).a).toBe(true);
    expect(classifyCrisis({ ...base, ph: 7.35, hco3: 17.9 }).a).toBe(true);
  });

  it('HHS requires glucose ≥ 600, hyperosmolality, no significant ketosis and pH ≥ 7.3 + HCO3 ≥ 15', () => {
    const hhs: CrisisInput = { glucose: 900, knownDiabetes: true, bohb: 1.2, ph: 7.34, hco3: 21, na: 150, bun: 60, mental: 'drowsy' };
    const r = classifyCrisis(hhs);
    expect(r.effectiveOsm).toBeCloseTo(350, 0);
    expect(r.diagnosis).toBe('hhs');
    expect(classifyCrisis({ ...hhs, glucose: 599 }).diagnosis).not.toBe('hhs');
    expect(classifyCrisis({ ...hhs, hco3: 14.9 }).diagnosis).not.toBe('hhs');
  });

  it('total osmolality > 320 qualifies even when effective osmolality ≤ 300', () => {
    const r = classifyCrisis({ glucose: 620, knownDiabetes: true, bohb: 0.8, ph: 7.38, hco3: 22, na: 115, bun: 170, mental: 'alert' });
    expect(r.effectiveOsm).toBeLessThanOrEqual(300);
    expect(r.totalOsm!).toBeGreaterThan(320);
    expect(r.diagnosis).toBe('hhs');
  });

  it('DKA with glucose ≥ 600 and hyperosmolality → mixed', () => {
    expect(classifyCrisis({ ...base, glucose: 800, na: 145 }).diagnosis).toBe('mixed');
  });

  it('severity bands follow Table 2 boundaries', () => {
    expect(dkaSeverity({ ph: 7.26, hco3: 16, bohb: 4, mental: 'alert' }).severity).toBe('mild');
    expect(dkaSeverity({ ph: 7.25, hco3: 16, bohb: 4, mental: 'alert' }).severity).toBe('moderate');
    expect(dkaSeverity({ ph: 7.28, hco3: 14.9, bohb: 4, mental: 'alert' }).severity).toBe('moderate');
    expect(dkaSeverity({ ph: 7.0, hco3: 10, bohb: 6, mental: 'alert' }).severity).toBe('moderate');
    expect(dkaSeverity({ ph: 6.99, hco3: 12, bohb: 4, mental: 'alert' }).severity).toBe('severe');
    expect(dkaSeverity({ ph: 7.2, hco3: 9.9, bohb: 4, mental: 'alert' }).severity).toBe('severe');
    expect(dkaSeverity({ ph: 7.2, hco3: 12, bohb: 6.1, mental: 'alert' }).severity).toBe('severe');
    expect(dkaSeverity({ ph: 7.28, hco3: 16, bohb: 4, mental: 'stupor' }).severity).toBe('severe');
  });

  it('never throws and always yields a known diagnosis for plausible inputs', () => {
    fc.assert(
      fc.property(
        fc.record({
          glucose: fc.double({ min: 20, max: 2500, noNaN: true }),
          knownDiabetes: fc.boolean(),
          bohb: fc.option(fc.double({ min: 0, max: 15, noNaN: true }), { nil: null }),
          ph: fc.option(fc.double({ min: 6.5, max: 7.7, noNaN: true }), { nil: null }),
          hco3: fc.option(fc.double({ min: 1, max: 45, noNaN: true }), { nil: null }),
          na: fc.double({ min: 100, max: 185, noNaN: true }),
          bun: fc.option(fc.double({ min: 2, max: 250, noNaN: true }), { nil: null }),
          mental: fc.constantFrom('alert', 'drowsy', 'stupor' as const),
        }),
        (input) => {
          const r = classifyCrisis(input);
          expect(Number.isFinite(r.effectiveOsm)).toBe(true);
          expect(['dka', 'euglycemic-dka', 'mixed', 'hhs', 'ketoacidosis-without-d', 'no-crisis', 'incomplete']).toContain(r.diagnosis);
          if (r.diagnosis === 'dka' || r.diagnosis === 'mixed' || r.diagnosis === 'euglycemic-dka') expect(r.severity).not.toBeNull();
          else expect(r.severity).toBeNull();
          if (r.diagnosis === 'hhs') {
            expect(input.glucose).toBeGreaterThanOrEqual(600);
            expect(r.k).toBe(false);
          }
        },
      ),
    );
  });
});

describe('potassium navigator', () => {
  it('holds insulin below 3.5 and replaces between 3.5 and 5.0', () => {
    expect(potassiumAction(3.49).zone).toBe('hold-insulin');
    expect(potassiumAction(3.5).zone).toBe('replace');
    expect(potassiumAction(5.0).zone).toBe('replace');
    expect(potassiumAction(5.01).zone).toBe('no-potassium');
  });
  it('zones are monotonic in K', () => {
    const order = { 'hold-insulin': 0, replace: 1, 'no-potassium': 2 } as const;
    fc.assert(
      fc.property(fc.double({ min: 1, max: 9, noNaN: true }), fc.double({ min: 0, max: 3, noNaN: true }), (k, d) => {
        expect(order[potassiumAction(k + d).zone]).toBeGreaterThanOrEqual(order[potassiumAction(k).zone]);
      }),
    );
  });
});

describe('initial plan', () => {
  it('holds insulin when K < 3.5 and computes weight-based rates', () => {
    const steps = initialPlan({ diagnosis: 'dka', severity: 'moderate', weightKg: 70, k: 3.1, glucose: 420, ph: 7.1, fluidCaution: false });
    const insulin = steps.find((s) => s.id === 'insulin')!;
    expect(insulin.detail).toMatch(/Hold insulin/);
    expect(insulin.detail).toMatch(/7 U\/h/);
    expect(steps.find((s) => s.id === 'potassium')!.urgent).toBe(true);
  });
  it('euglycaemic DKA gets dextrose from the start; bicarbonate only for pH < 7.0', () => {
    const steps = initialPlan({ diagnosis: 'euglycemic-dka', severity: 'moderate', weightKg: 80, k: 4.4, glucose: 160, ph: 7.05, fluidCaution: false });
    expect(steps.find((s) => s.id === 'dextrose')!.title).toMatch(/start/);
    expect(steps.find((s) => s.id === 'bicarbonate')).toBeUndefined();
    const severe = initialPlan({ diagnosis: 'dka', severity: 'severe', weightKg: 80, k: 4.4, glucose: 500, ph: 6.9, fluidCaution: true });
    expect(severe.find((s) => s.id === 'bicarbonate')).toBeDefined();
    expect(severe.find((s) => s.id === 'fluids')!.detail).toMatch(/250 mL/);
  });
  it('HHS uses 0.05 U/kg/h', () => {
    const steps = initialPlan({ diagnosis: 'hhs', severity: null, weightKg: 60, k: 4.2, glucose: 900, fluidCaution: false });
    expect(steps.find((s) => s.id === 'insulin')!.detail).toMatch(/0\.05 U\/kg\/h \(3 U\/h\)/);
  });
  it('returns no steps when there is no crisis', () => {
    expect(initialPlan({ diagnosis: 'no-crisis', severity: null, weightKg: 70, k: 4, glucose: 300, fluidCaution: false })).toHaveLength(0);
  });
});

describe('resolution', () => {
  it('requires ketones < 0.6 and (pH ≥ 7.3 or HCO3 ≥ 18); anion gap is not a criterion', () => {
    expect(dkaResolved({ bohb: 0.5, ph: 7.31, hco3: 16 }).resolved).toBe(true);
    expect(dkaResolved({ bohb: 0.5, ph: 7.25, hco3: 18 }).resolved).toBe(true);
    expect(dkaResolved({ bohb: 0.6, ph: 7.35, hco3: 20 }).resolved).toBe(false);
    expect(dkaResolved({ bohb: null, ph: 7.35, hco3: 20 }).resolved).toBe(false);
  });
  it('HHS resolution', () => {
    expect(hhsResolved({ osm: 298, glucose: 240, urineOutputMlKgH: 0.6, cognitionImproved: true })).toBe(true);
    expect(hhsResolved({ osm: 305, glucose: 240, urineOutputMlKgH: 0.6, cognitionImproved: true })).toBe(false);
  });
  it('transition TDD', () => {
    expect(transitionTdd(80, false)).toEqual({ low: 40, high: 48 });
    expect(transitionTdd(80, true)).toEqual({ low: 24, high: 24 });
  });
});

describe('acid–base helpers', () => {
  it('anion gap, albumin correction and delta ratio', () => {
    const ag = anionGap(135, 95, 10);
    expect(ag).toBe(30);
    expect(albuminCorrectedAnionGap(10, 2)).toBe(15);
    expect(deltaRatio(30, 10)).toBeCloseTo(18 / 14, 5);
    expect(deltaRatio(20, 26)).toBeNull();
    expect(interpretDeltaRatio(0.3).band).toBe('nagma');
    expect(interpretDeltaRatio(0.6).band).toBe('mixed');
    expect(interpretDeltaRatio(1.2).band).toBe('pure-hagma');
    expect(interpretDeltaRatio(2.5).band).toBe('hagma-plus-alkalosis');
  });
  it("Winter's formula and compensation", () => {
    expect(wintersExpectedPco2(10)).toEqual({ low: 21, mid: 23, high: 25 });
    expect(respiratoryCompensation(23, 10)).toBe('appropriate');
    expect(respiratoryCompensation(32, 10)).toBe('additional-respiratory-acidosis');
    expect(respiratoryCompensation(15, 10)).toBe('additional-respiratory-alkalosis');
  });
  it('osmolality and corrected sodium', () => {
    expect(effectiveOsmolality(140, 180)).toBe(290);
    expect(calculatedOsmolality(140, 180, 28)).toBe(300);
    expect(correctedSodium(130, 600)).toBe(138);
    expect(correctedSodium(130, 600, 2.4)).toBe(142);
    expect(correctedSodium(130, 80)).toBe(130);
  });
});
