export interface HadithCategory {
  id: string;
  title: string;
  description?: string;
  accent: string;
  icon: string;
  itemCount: number;
}

export interface HadithItem {
  id: string;
  title: string;
  translations: string[];
}

export interface HadithListMeta {
  currentPage: number;
  lastPage: number;
  totalItems: number;
  perPage: number;
}

export interface HadithWordMeaning {
  word: string;
  meaning: string;
}

export interface HadithDetail {
  id: string;
  title: string;
  hadeeth: string;
  attribution: string;
  grade: string;
  explanation: string;
  hints: string[];
  reference: string;
  hadeethIntro?: string;
  wordsMeanings: HadithWordMeaning[];
  categories: string[];
  translations: string[];
}
