import type { ModuleId } from './modules';

export interface Question {
  id: string;
  module: ModuleId;
  stem: string;
  options: string[];
  answer: number;
  explanation: string;
  /** Why specific distractors are wrong (index → note). */
  why?: Record<number, string>;
  refs: string[];
}

export interface Flashcard {
  id: string;
  module: ModuleId;
  front: string;
  back: string;
}

export interface CaseDatum {
  label: string;
  value: string;
  flag?: 'high' | 'low' | 'critical';
}

export interface CaseOption {
  text: string;
  correct: boolean;
  feedback: string;
}

export interface CaseStage {
  time: string;
  narrative: string;
  data?: CaseDatum[];
  question: string;
  options: CaseOption[];
  teaching?: string;
}

export interface TrendSeries {
  key: string;
  label: string;
  unit: string;
  /** Shaded target / reference band. */
  band?: [number, number];
  /** One value per stage (null = not measured). */
  values: (number | null)[];
}

export interface ClinicalCase {
  id: string;
  title: string;
  module: ModuleId;
  level: 'core' | 'advanced';
  summary: string;
  stages: CaseStage[];
  trend?: TrendSeries[];
  takeaways: string[];
  refs: string[];
}
