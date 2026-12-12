import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { review, type CardState, type Grade } from '../lib/srs';

export type Theme = 'light' | 'dark' | 'system';

export interface QuizRecord {
  attempts: number;
  correct: number;
  lastCorrect: boolean;
  lastAt: number;
}

export interface CaseRecord {
  score: number;
  max: number;
  completedAt: number;
}

interface AppState {
  theme: Theme;
  sections: Record<string, true>;
  quiz: Record<string, QuizRecord>;
  cards: Record<string, CardState>;
  cases: Record<string, CaseRecord>;
  lastPath: string | null;
  setTheme: (t: Theme) => void;
  toggleSection: (moduleId: string, sectionId: string) => void;
  recordAnswer: (questionId: string, correct: boolean) => void;
  reviewCard: (cardId: string, grade: Grade) => void;
  recordCase: (caseId: string, score: number, max: number) => void;
  setLastPath: (p: string) => void;
  resetProgress: () => void;
  importProgress: (data: unknown) => boolean;
}

export const sectionKey = (moduleId: string, sectionId: string) => `${moduleId}:${sectionId}`;

const emptyProgress = { sections: {}, quiz: {}, cards: {}, cases: {}, lastPath: null };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      theme: 'system',
      ...emptyProgress,
      setTheme: (theme) => set({ theme }),
      toggleSection: (moduleId, sectionId) =>
        set((s) => {
          const key = sectionKey(moduleId, sectionId);
          const sections = { ...s.sections };
          if (sections[key]) delete sections[key];
          else sections[key] = true;
          return { sections };
        }),
      recordAnswer: (questionId, correct) =>
        set((s) => {
          const prev = s.quiz[questionId];
          return {
            quiz: {
              ...s.quiz,
              [questionId]: {
                attempts: (prev?.attempts ?? 0) + 1,
                correct: (prev?.correct ?? 0) + (correct ? 1 : 0),
                lastCorrect: correct,
                lastAt: Date.now(),
              },
            },
          };
        }),
      reviewCard: (cardId, grade) => set((s) => ({ cards: { ...s.cards, [cardId]: review(s.cards[cardId], grade, Date.now()) } })),
      recordCase: (caseId, score, max) => set((s) => ({ cases: { ...s.cases, [caseId]: { score, max, completedAt: Date.now() } } })),
      setLastPath: (lastPath) => set({ lastPath }),
      resetProgress: () => set({ ...emptyProgress }),
      importProgress: (data) => {
        if (!isRecord(data)) return false;
        const { sections, quiz, cards, cases } = data;
        if (![sections, quiz, cards, cases].every((x) => x === undefined || isRecord(x))) return false;
        set({
          sections: (sections as AppState['sections']) ?? {},
          quiz: (quiz as AppState['quiz']) ?? {},
          cards: (cards as AppState['cards']) ?? {},
          cases: (cases as AppState['cases']) ?? {},
        });
        return true;
      },
    }),
    {
      name: 'endo-master-v2',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ theme: s.theme, sections: s.sections, quiz: s.quiz, cards: s.cards, cases: s.cases, lastPath: s.lastPath }),
    },
  ),
);

export function applyTheme(theme: Theme) {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}
