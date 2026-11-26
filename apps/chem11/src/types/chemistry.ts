export type ChapterId = 1 | 2 | 3;

export interface FormulaItem {
  id: string;
  label: string;
  tex: string;
  bookRef?: string;
  variables: { symbol: string; meaning: string; unit: string }[];
  konkoorNote?: string;
}

export interface PracticeQuestion {
  id: string;
  type: 'mcq' | 'numeric';
  difficulty: 'مفهومی' | 'تمرین کتاب' | 'کنکوری' | 'چالشی';
  source?: string;
  prompt: string;
  promptTex?: string;
  options?: { label: string; tex?: string }[];
  correctIndex?: number;
  numericAnswer?: number;
  tolerance?: number;
  unit?: string;
  hint: string;
  solutionSteps: { text: string; tex?: string }[];
}

export interface SubsectionData {
  id: string;
  chapterId: ChapterId;
  numberFa: string;
  title: string;
  bookPages: string;
  subtitle: string;
  konkoorWeight: 'پایه' | 'مهم' | 'خیلی مهم' | 'فوق‌العاده پرتکرار';
  summary: string[];
  keyConcepts?: string[];
  formulas: FormulaItem[];
  konkoorTips: string[];
  commonTraps: string[];
  questions: PracticeQuestion[];
  hasDynamicGenerator?: boolean;
}

export interface ChapterMeta {
  id: ChapterId;
  numberFa: string;
  title: string;
  subtitle: string;
  bookPages: string;
  konkoorShare: string;
  accent: 'cyan' | 'emerald' | 'violet';
  description: string;
}
