export type QuranDisplayMode = 'first-ayah-basmala' | 'separate-basmala' | 'no-basmala';

export interface QuranAyah {
  number: number;
  text: string;
}

export interface QuranSurahMeta {
  id: number;
  name: string;
  transliteration: string;
  ayahCount: number;
  revelationType: 'مكية' | 'مدنية';
  hasEmbeddedBasmala: boolean;
  displayMode: QuranDisplayMode;
}

export interface QuranSurah extends QuranSurahMeta {
  basmalaText: string | null;
  ayahs: QuranAyah[];
}
