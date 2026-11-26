export type SubjectKey = 'physics' | 'chemistry' | 'math';
export type GradeNum = 10 | 11 | 12;

export interface CatalogLesson {
  id: string;
  chapterId: number;
  chapterTitle: string;
  numberFa: string;
  title: string;
  subtitle: string;
  bookPages: string;
  konkoorWeight: string;
  hasDynamicGenerator: boolean;
}

export interface CatalogChapter {
  id: number;
  numberFa: string;
  title: string;
  subtitle: string;
  bookPages: string;
  firstLessonId: string;
  lessonCount: number;
}

export interface CatalogBook {
  slug: string; // e.g. 'phys10'
  subject: SubjectKey;
  subjectFa: string;
  grade: GradeNum;
  gradeFa: string;
  title: string;
  officialName: string;
  code: string;
  storagePrefix: string; // e.g. 'phys10'
  chapterCount: number;
  lessonCount: number;
  formulaCount: number;
  questionCount: number;
  dynamicCount: number;
  chapters: CatalogChapter[];
  lessons: CatalogLesson[];
}

export interface CatalogData {
  generatedAt: string;
  books: CatalogBook[];
}
