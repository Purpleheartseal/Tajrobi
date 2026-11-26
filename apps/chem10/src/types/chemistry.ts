export type ChapterId = 1 | 2 | 3;

export interface FormulaItem {
  id: string;
  label: string;
  tex: string;
  bookRef?: string; // e.g. "صفحه ۴ کتاب" or "رابطه فصل ۱"
  variables: { symbol: string; meaning: string; unit: string }[];
  konkoorNote?: string;
}

export interface KeyConceptItem {
  term: string;
  definition: string;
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
  id: string; // e.g. "1-1"
  chapterId: ChapterId;
  numberFa: string; // e.g. "۱-۱"
  title: string;
  bookPages: string; // e.g. "صفحه ۱ تا ۹"
  subtitle: string;
  konkoorWeight: 'پایه' | 'مهم' | 'خیلی مهم' | 'فوق‌العاده پرتکرار';
  summary: string[];
  keyConcepts?: KeyConceptItem[];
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
