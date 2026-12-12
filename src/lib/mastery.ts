import { MODULES, type ModuleId } from '../data/modules';
import type { Flashcard, Question } from '../data/types';
import { masteredFraction, type CardState } from './srs';

export interface Mastery {
  reading: number;
  quiz: number;
  cards: number;
  overall: number;
  sectionsDone: number;
  sectionsTotal: number;
  questionsCorrect: number;
  questionsTotal: number;
}

export interface ProgressSnapshot {
  sections: Record<string, true>;
  quiz: Record<string, { lastCorrect: boolean }>;
  cards: Record<string, CardState>;
}

/** Weighted: 30% sections understood, 45% questions currently answered correctly, 25% cards in box ≥ 3. */
export function moduleMastery(moduleId: ModuleId, p: ProgressSnapshot, questions: Question[], flashcards: Flashcard[]): Mastery {
  const mod = MODULES.find((m) => m.id === moduleId);
  const sectionsTotal = mod?.sections.length ?? 0;
  const sectionsDone = mod ? mod.sections.filter((s) => p.sections[`${moduleId}:${s.id}`]).length : 0;
  const qs = questions.filter((q) => q.module === moduleId);
  const questionsCorrect = qs.filter((q) => p.quiz[q.id]?.lastCorrect).length;
  const cardIds = flashcards.filter((c) => c.module === moduleId).map((c) => c.id);
  const reading = sectionsTotal ? sectionsDone / sectionsTotal : 0;
  const quiz = qs.length ? questionsCorrect / qs.length : 0;
  const cards = masteredFraction(cardIds, p.cards);
  const weights = { reading: 0.3, quiz: qs.length ? 0.45 : 0, cards: cardIds.length ? 0.25 : 0 };
  const wsum = weights.reading + weights.quiz + weights.cards;
  const overall = wsum ? (reading * weights.reading + quiz * weights.quiz + cards * weights.cards) / wsum : 0;
  return { reading, quiz, cards, overall, sectionsDone, sectionsTotal, questionsCorrect, questionsTotal: qs.length };
}
