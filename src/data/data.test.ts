import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { reachable } from '../components/viz/DecisionTree';
import { optionOrder } from '../lib/order';
import { THYROID_AXIS, HPA_AXIS } from './axes';
import { CASES } from './cases';
import { FLASHCARDS } from './flashcards';
import { MODULES, MODULE_BY_ID } from './modules';
import { QUESTIONS } from './questions';
import { REFERENCES, REF_BY_ID } from './references';
import { TOOLS } from './tools';
import { TREES } from './trees';

const unique = (xs: string[]) => new Set(xs).size === xs.length;
const dupes = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);
const missingRefs = (ids: string[]) => ids.filter((id) => !REF_BY_ID[id]);

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return sourceFiles(p);
    return /\.(ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f) ? [p] : [];
  });
}

describe('references', () => {
  it('have unique ids and well-formed identifiers', () => {
    expect(dupes(REFERENCES.map((r) => r.id))).toEqual([]);
    for (const r of REFERENCES) {
      expect(r.pmid || r.doi, r.id).toBeTruthy();
      if (r.pmid) expect(r.pmid, r.id).toMatch(/^\d{5,9}$/);
      if (r.doi) expect(r.doi, r.id).toMatch(/^10\.\d{4,9}\/\S+$/);
      expect(r.year, r.id).toBeGreaterThanOrEqual(1950);
      expect(r.year, r.id).toBeLessThanOrEqual(2026);
      expect(r.citation.length, r.id).toBeGreaterThan(30);
    }
  });

  it('every id cited anywhere in the source exists, and every reference is cited somewhere', () => {
    const root = join(__dirname, '..');
    const files = sourceFiles(root).filter((f) => !f.endsWith(join('data', 'references.ts')));
    const text = files.map((f) => readFileSync(f, 'utf8')).join('\n');
    // Citation arrays: Cite ids={[...]}, refs={[...]}, refs: [...]
    const cited = new Set<string>();
    for (const m of text.matchAll(/(?:ids=\{|refs=\{|refs:\s*)\[([^\]]*)\]/g)) {
      for (const id of m[1].matchAll(/'([^']+)'/g)) cited.add(id[1]);
    }
    expect([...cited].filter((id) => !REF_BY_ID[id])).toEqual([]);
    const unused = REFERENCES.filter((r) => !cited.has(r.id)).map((r) => r.id);
    expect(unused).toEqual([]);
  });
});

describe('modules', () => {
  it('have unique ids, paths and section ids, and valid refs', () => {
    expect(unique(MODULES.map((m) => m.id))).toBe(true);
    expect(unique(MODULES.map((m) => m.path))).toBe(true);
    for (const m of MODULES) {
      expect(dupes(m.sections.map((s) => s.id)), m.id).toEqual([]);
      expect(m.sections.length, m.id).toBeGreaterThan(2);
      expect(missingRefs(m.refs), m.id).toEqual([]);
      expect(m.sections.map((s) => s.id), m.id).not.toContain('check');
    }
  });

  it('every module has questions and flashcards', () => {
    for (const m of MODULES) {
      expect(QUESTIONS.filter((q) => q.module === m.id).length, m.id).toBeGreaterThanOrEqual(5);
      expect(FLASHCARDS.filter((c) => c.module === m.id).length, m.id).toBeGreaterThanOrEqual(8);
    }
  });
});

describe('questions', () => {
  it('are well-formed', () => {
    expect(dupes(QUESTIONS.map((q) => q.id))).toEqual([]);
    for (const q of QUESTIONS) {
      expect(MODULE_BY_ID[q.module], q.id).toBeDefined();
      expect(q.options.length, q.id).toBeGreaterThanOrEqual(3);
      expect(q.options.length, q.id).toBeLessThanOrEqual(6);
      expect(unique(q.options), q.id).toBe(true);
      expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, q.id).toBe(true);
      for (const k of Object.keys(q.why ?? {})) {
        const i = Number(k);
        expect(i >= 0 && i < q.options.length && i !== q.answer, `${q.id} why[${k}]`).toBe(true);
      }
      expect(q.refs.length, q.id).toBeGreaterThan(0);
      expect(missingRefs(q.refs), q.id).toEqual([]);
      expect(q.explanation.length, q.id).toBeGreaterThan(20);
    }
  });

  it('do not show the answer in a predictable position', () => {
    const counts = [0, 0, 0, 0, 0, 0];
    QUESTIONS.forEach((q) => counts[optionOrder(q.options.length, q.id).indexOf(q.answer)]++);
    expect(Math.max(...counts) / QUESTIONS.length).toBeLessThan(0.4);
  });
});

describe('flashcards', () => {
  it('are well-formed', () => {
    expect(dupes(FLASHCARDS.map((c) => c.id))).toEqual([]);
    for (const c of FLASHCARDS) {
      expect(MODULE_BY_ID[c.module], c.id).toBeDefined();
      expect(c.front.trim().length, c.id).toBeGreaterThan(3);
      expect(c.back.trim().length, c.id).toBeGreaterThan(3);
    }
  });
});

describe('cases', () => {
  it('are well-formed', () => {
    expect(dupes(CASES.map((c) => c.id))).toEqual([]);
    for (const c of CASES) {
      expect(MODULE_BY_ID[c.module], c.id).toBeDefined();
      expect(c.stages.length, c.id).toBeGreaterThanOrEqual(2);
      expect(c.takeaways.length, c.id).toBeGreaterThan(0);
      expect(missingRefs(c.refs), c.id).toEqual([]);
      c.stages.forEach((s, i) => {
        expect(s.options.filter((o) => o.correct).length, `${c.id} stage ${i}`).toBe(1);
        expect(s.options.length, `${c.id} stage ${i}`).toBeGreaterThanOrEqual(3);
        s.options.forEach((o) => expect(o.feedback.length, `${c.id} stage ${i}`).toBeGreaterThan(10));
      });
      for (const t of c.trend ?? []) {
        expect(t.values.length, `${c.id} ${t.key}`).toBe(c.stages.length);
        expect(t.values.some((v) => v != null), `${c.id} ${t.key}`).toBe(true);
        if (t.band) expect(t.band[0], `${c.id} ${t.key}`).toBeLessThan(t.band[1]);
      }
    }
  });
});

describe('case answer positions', () => {
  it('are not predictable', () => {
    const counts = [0, 0, 0, 0, 0, 0];
    let n = 0;
    CASES.forEach((c) =>
      c.stages.forEach((s, i) => {
        counts[optionOrder(s.options.length, `${c.id}:${i}`).indexOf(s.options.findIndex((o) => o.correct))]++;
        n++;
      }),
    );
    expect(Math.max(...counts) / n).toBeLessThan(0.45);
  });
});

describe('decision trees', () => {
  it.each(TREES.map((t) => [t.id, t] as const))('%s: every branch leads somewhere and every node is reachable', (_, tree) => {
    expect(tree.nodes[tree.root]).toBeDefined();
    for (const [id, n] of Object.entries(tree.nodes)) {
      if (n.kind === 'question') {
        expect(n.options.length, id).toBeGreaterThanOrEqual(2);
        for (const o of n.options) expect(tree.nodes[o.next], `${id} → ${o.next}`).toBeDefined();
      }
    }
    expect([...reachable(tree)].sort()).toEqual(Object.keys(tree.nodes).sort());
    expect(missingRefs(tree.refs ?? [])).toEqual([]);
  });

  it('tree ids are unique', () => {
    expect(unique(TREES.map((t) => t.id))).toBe(true);
  });
});

describe('calculators', () => {
  it('point at real modules, sections and references', () => {
    expect(dupes(TOOLS.map((t) => t.id))).toEqual([]);
    for (const t of TOOLS) {
      const m = MODULE_BY_ID[t.module];
      expect(m, t.id).toBeDefined();
      expect(m.sections.some((s) => s.id === t.section), `${t.id} → ${t.section}`).toBe(true);
      expect(missingRefs(t.refs), t.id).toEqual([]);
    }
  });
});

describe('axis simulators', () => {
  it.each([
    ['thyroid', THYROID_AXIS],
    ['hpa', HPA_AXIS],
  ] as const)('%s scenarios have unique ids', (_, axis) => {
    expect(unique(axis.scenarios.map((s) => s.id))).toBe(true);
  });
});
