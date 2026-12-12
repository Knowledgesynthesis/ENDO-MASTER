import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from '../App';
import { CASES } from '../data/cases';
import { MODULES } from '../data/modules';
import { QUESTIONS } from '../data/questions';
import { TOOLS } from '../data/tools';
import { useApp } from '../store/useApp';

const T = { timeout: 8000 };

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const h1 = () => screen.findByRole('heading', { level: 1 }, T);
const buttonWithText = (text: string) => {
  const b = screen.getAllByRole('button').find((el) => el.textContent?.includes(text));
  if (!b) throw new Error(`No button containing: ${text}`);
  return b;
};

beforeEach(() => {
  useApp.setState({ sections: {}, quiz: {}, cards: {}, cases: {}, lastPath: null });
});

describe('every route renders', () => {
  it.each([
    ['/', /working it out/i],
    ['/tools', /^Calculators$/],
    ['/cases', /^Clinical cases$/],
    ['/quiz', /^Question bank$/],
    ['/flashcards', /^Flashcards$/],
    ['/references', /^Evidence base$/],
    ['/about', /^About and progress$/],
    ['/no-such-page', /^Page not found$/],
    ['/assessment', /^Question bank$/],
    ['/settings', /^About and progress$/],
    ['/chronic-thyroid', /^Thyroid function & disease$/],
  ])('%s', async (path, title) => {
    renderAt(path);
    expect((await h1()).textContent).toMatch(title);
  });

  it.each(MODULES.map((m) => [m.path, m] as const))('%s renders every section in modules.ts', async (path, m) => {
    renderAt(path);
    expect((await h1()).textContent).toBe(m.title);
    for (const s of m.sections) expect(document.getElementById(s.id), `${m.id}#${s.id}`).not.toBeNull();
    expect(document.getElementById('check')).not.toBeNull();
  });
});

describe('calculators', () => {
  it.each(TOOLS.map((t) => [t.id, t] as const))('%s renders', async (id, t) => {
    renderAt(`/tools?tool=${id}`);
    expect((await h1()).textContent).toBe(t.title);
    expect(screen.getByTestId('tool-body').textContent?.length).toBeGreaterThan(20);
  });

  it('search filters the index', async () => {
    renderAt('/tools');
    await h1();
    fireEvent.change(screen.getByLabelText('Search calculators'), { target: { value: 'cortisol' } });
    expect(screen.queryByText('Cosyntropin (Synacthen) test')).not.toBeNull();
    expect(screen.queryByText('Potassium gate for insulin')).toBeNull();
  });

  it('an unknown calculator falls back to the index', async () => {
    renderAt('/tools?tool=nope');
    expect((await h1()).textContent).toBe('Calculators');
    expect(screen.getByText(/No calculator called/)).toBeTruthy();
  });
});

describe('cases', () => {
  it.each(CASES.map((c) => [c.id, c] as const))('%s can be played to the end', async (id, c) => {
    renderAt(`/cases/${id}`);
    expect((await h1()).textContent).toBe(c.title);
    for (const [i, stage] of c.stages.entries()) {
      const wrong = stage.options.find((o) => !o.correct)!;
      const right = stage.options.find((o) => o.correct)!;
      if (i === 0) {
        fireEvent.click(buttonWithText(wrong.text));
        expect(screen.getByText(wrong.feedback)).toBeTruthy();
      }
      fireEvent.click(buttonWithText(right.text));
      expect(screen.getByText(right.feedback)).toBeTruthy();
      fireEvent.click(buttonWithText(i + 1 < c.stages.length ? 'Next' : 'Finish case'));
    }
    expect(screen.getByText('Take home')).toBeTruthy();
    expect(useApp.getState().cases[id]).toMatchObject({ score: c.stages.length - 1, max: c.stages.length });
  });

  it('number keys answer and Enter advances', async () => {
    const c = CASES[0];
    renderAt(`/cases/${c.id}`);
    await h1();
    const correctText = c.stages[0].options.find((o) => o.correct)!.text;
    const optionButtons = screen.getAllByRole('button').filter((b) => b.getAttribute('aria-pressed') != null);
    const pos = optionButtons.findIndex((b) => b.textContent?.includes(correctText));
    fireEvent.keyDown(window, { key: String(pos + 1) });
    expect(screen.getByText(c.stages[0].options.find((o) => o.correct)!.feedback)).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByText(new RegExp(`Decision 2 of ${c.stages.length}`))).toBeTruthy();
  });

  it('an unknown case shows a way back', async () => {
    renderAt('/cases/nope');
    expect((await h1()).textContent).toBe('Case not found');
  });
});

describe('question bank', () => {
  it('runs a practice session and records every answer', async () => {
    renderAt('/quiz?module=labs');
    await h1();
    const labs = QUESTIONS.filter((q) => q.module === 'labs');
    fireEvent.click(buttonWithText('Start'));
    for (let i = 0; i < Math.min(10, labs.length); i++) {
      const stem = screen.getByTestId('question-card').querySelector('p')!.textContent!;
      const q = labs.find((x) => x.stem === stem)!;
      fireEvent.click(buttonWithText(q.options[q.answer]));
      expect(screen.getByText('Correct.')).toBeTruthy();
      fireEvent.click(buttonWithText(i + 1 < Math.min(10, labs.length) ? 'Next question' : 'See results'));
    }
    const n = Math.min(10, labs.length);
    expect((await h1()).textContent).toBe(`${n} of ${n} right (100%)`);
    expect(Object.keys(useApp.getState().quiz)).toHaveLength(n);
  });

  it('exam mode hides feedback until the end', async () => {
    renderAt('/quiz?module=cushing');
    await h1();
    fireEvent.click(screen.getByRole('radio', { name: 'Exam: feedback at the end' }));
    fireEvent.click(buttonWithText('Start'));
    const stem = screen.getByTestId('question-card').querySelector('p')!.textContent!;
    const q = QUESTIONS.find((x) => x.stem === stem)!;
    fireEvent.click(buttonWithText(q.options[(q.answer + 1) % q.options.length]));
    expect(screen.queryByText(q.explanation)).toBeNull();
    fireEvent.click(buttonWithText('End now'));
    expect((await h1()).textContent).toBe('0 of 1 right (0%)');
    expect(screen.getByText(q.explanation)).toBeTruthy();
  });
});

describe('flashcards', () => {
  it('flip and grade updates the schedule', async () => {
    renderAt('/flashcards?module=calcium');
    await h1();
    fireEvent.click(buttonWithText('Study'));
    fireEvent.keyDown(window, { key: ' ' });
    fireEvent.click(buttonWithText('Good'));
    await waitFor(() => expect(Object.values(useApp.getState().cards)).toHaveLength(1));
    expect(Object.values(useApp.getState().cards)[0].box).toBe(1);
  });
});

describe('progress', () => {
  it('rejects a malformed import and accepts a valid one', () => {
    expect(useApp.getState().importProgress('nonsense')).toBe(false);
    expect(useApp.getState().importProgress({ quiz: [] })).toBe(false);
    expect(useApp.getState().importProgress({ sections: { 'dka:model': true } })).toBe(true);
    expect(useApp.getState().sections).toEqual({ 'dka:model': true });
  });
});
