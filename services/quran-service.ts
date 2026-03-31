import quranMetadata from '@/data/quran/metadata.json';
import quranSurahs from '@/data/quran/surahs.json';
import { QuranSurah, QuranSurahMeta } from '@/types/quran';

const metadata = quranMetadata as QuranSurahMeta[];
const surahs = quranSurahs as QuranSurah[];

export function getQuranSurahMetas(): QuranSurahMeta[] {
  return metadata;
}

export function getQuranSurahById(id: number): QuranSurah | null {
  return surahs.find((surah) => surah.id === id) ?? null;
}
