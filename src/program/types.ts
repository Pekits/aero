export type ModuleKey = 'understand' | 'observe' | 'protect' | 'build';

export type LessonText = {
  title: string;
  /** Short paragraphs. */
  body: string[];
  /** The one idea to remember. */
  key: string;
  /** Optional practice steps. */
  practice?: string[];
  /** Reflection question; the answer is saved. */
  prompt: string;
};

export type ProgramText = {
  modules: Record<ModuleKey, { title: string; desc: string }>;
  /** Exactly 30 lessons, day 1 first. */
  lessons: LessonText[];
};
