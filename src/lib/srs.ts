/* Leitner-style spaced repetition (5 boxes). */

export interface CardState {
  box: number; // 1..5
  due: number; // epoch ms
  reviews: number;
  lapses: number;
}

export type Grade = 'again' | 'good' | 'easy';

export const BOX_INTERVAL_DAYS: Record<number, number> = { 1: 1, 2: 3, 3: 7, 4: 16, 5: 35 };
export const AGAIN_DELAY_MS = 10 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export function review(prev: CardState | undefined, grade: Grade, now: number): CardState {
  const box = prev?.box ?? 0;
  const reviews = (prev?.reviews ?? 0) + 1;
  const lapses = prev?.lapses ?? 0;
  if (grade === 'again') return { box: 1, due: now + AGAIN_DELAY_MS, reviews, lapses: lapses + (prev ? 1 : 0) };
  const next = Math.min(5, Math.max(1, box + (grade === 'easy' ? 2 : 1)));
  return { box: next, due: now + BOX_INTERVAL_DAYS[next] * DAY, reviews, lapses };
}

export function isDue(state: CardState | undefined, now: number): boolean {
  return !state || state.due <= now;
}

/**
 * Builds a study queue: due review cards first (most overdue first), then unseen cards up to `newLimit`.
 */
export function buildQueue<T extends { id: string }>(cards: T[], states: Record<string, CardState>, now: number, newLimit = 15): T[] {
  const due = cards
    .filter((c) => states[c.id] && states[c.id].due <= now)
    .sort((a, b) => states[a.id].due - states[b.id].due);
  const fresh = cards.filter((c) => !states[c.id]).slice(0, newLimit);
  return [...due, ...fresh];
}

export function masteredFraction(ids: string[], states: Record<string, CardState>): number {
  if (!ids.length) return 0;
  return ids.filter((id) => (states[id]?.box ?? 0) >= 3).length / ids.length;
}

/** Short human label for a delay: "10 min", "3 days". */
export function humanInterval(ms: number): string {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${Math.max(1, min)} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h`;
  const d = Math.round(h / 24);
  if (d < 60) return `${d} day${d === 1 ? '' : 's'}`;
  return `${Math.round(d / 30)} months`;
}
