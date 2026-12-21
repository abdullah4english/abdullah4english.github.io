export type Lang = 'tr' | 'en';
export type Text = string | { tr?: string; en?: string };

export interface Sentence { en: string; tr: string }
export interface Chapter {
  title: string;
  tr: string;
  audio?: string;
  img?: string;
  /** paragraphs -> sentences */
  paras: Sentence[][];
}
export interface VocabItem { en: string; tr: string }
export interface Question { q: string; options: string[]; answer: number }
export interface Story {
  id: string;
  title: Text;
  titleEn?: string;
  summary?: Text;
  level?: string;
  minutes?: number;
  cover?: string;
  chapters: Chapter[];
  vocab: VocabItem[];
  questions: Question[];
}
export interface StoryFile { stories: Story[] }

export interface Resource {
  id: string;
  type: string;
  icon?: string;
  title: Text;
  description?: Text;
  data?: string;
  soon?: boolean;
}
export interface Level { id: string; cefr?: string; title: Text; description?: Text; resources: Resource[] }
export interface Goal { id: string; icon?: string; title: Text; description?: Text; levels: Level[] }
export interface Catalog { goals: Goal[] }
