import AsyncStorage from '@react-native-async-storage/async-storage';

import { storageKeys } from '@/constants/storage';
import { getSurahById } from '@/data/surah-names';
import { ApiReciter, ApiReciterMoshaf, ReciterDetail, ReciterMoshaf, ReciterSummary } from '@/types/reciters';

const RECITERS_API_URL = 'https://mp3quran.net/api/v3/reciters?language=ar';

interface RecitersResponse {
  reciters: ApiReciter[];
}

function getUniqueSortedSurahIds(list: string) {
  return [...new Set(parseSurahList(list))].sort((left, right) => left - right);
}

function isCompleteMoshaf(moshaf: ApiReciterMoshaf) {
  const surahIds = getUniqueSortedSurahIds(moshaf.surah_list);

  return (
    moshaf.surah_total === 114 &&
    surahIds.length === 114 &&
    surahIds.every((surahId, index) => surahId === index + 1)
  );
}

function parseSurahList(list: string) {
  return list
    .split(',')
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isFinite(value) && value > 0);
}

function normalizeServerUrl(server: string) {
  return server.endsWith('/') ? server : `${server}/`;
}

function mapMoshaf(moshaf: ApiReciterMoshaf): ReciterMoshaf {
  return {
    id: moshaf.id,
    name: moshaf.name,
    server: normalizeServerUrl(moshaf.server),
    surahTotal: moshaf.surah_total,
    surahIds: getUniqueSortedSurahIds(moshaf.surah_list),
  };
}

function mapReciterSummary(reciter: ApiReciter): ReciterSummary | null {
  const primaryMoshaf = reciter.moshaf?.find(
    (item) => item.server && item.surah_list && isCompleteMoshaf(item),
  );

  if (!primaryMoshaf) {
    return null;
  }

  const availableSurahIds = getUniqueSortedSurahIds(primaryMoshaf.surah_list);

  return {
    id: reciter.id,
    name: reciter.name,
    letter: reciter.letter,
    moshafName: primaryMoshaf.name,
    surahTotal: primaryMoshaf.surah_total,
    availableSurahIds,
    server: normalizeServerUrl(primaryMoshaf.server),
  };
}

async function readCache<T>(key: string): Promise<T | null> {
  try {
    const rawValue = await AsyncStorage.getItem(key);
    return rawValue ? (JSON.parse(rawValue) as T) : null;
  } catch {
    return null;
  }
}

async function writeCache<T>(key: string, value: T) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the app responsive if caching fails.
  }
}

async function fetchRecitersApi(url: string) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Reciters API request failed: ${response.status}`);
  }

  return (await response.json()) as RecitersResponse;
}

export async function getReciters(forceRefresh = false): Promise<ReciterSummary[]> {
  if (!forceRefresh) {
    const cached = await readCache<ReciterSummary[]>(storageKeys.reciters);
    if (cached?.length) {
      return cached;
    }
  }

  const payload = await fetchRecitersApi(RECITERS_API_URL);
  const reciters = payload.reciters
    .map(mapReciterSummary)
    .filter((item): item is ReciterSummary => Boolean(item))
    .sort((left, right) => left.name.localeCompare(right.name, 'ar'));

  await writeCache(storageKeys.reciters, reciters);
  return reciters;
}

export async function getReciter(id: number, forceRefresh = false): Promise<ReciterDetail> {
  const cacheKey = storageKeys.reciter(id);

  if (!forceRefresh) {
    const cached = await readCache<ReciterDetail>(cacheKey);
    if (cached?.moshafs?.length) {
      return cached;
    }
  }

  const payload = await fetchRecitersApi(`${RECITERS_API_URL}&reciter=${id}`);
  const reciter = payload.reciters[0];

  if (!reciter) {
    throw new Error('Reciter not found');
  }

  const completeMoshafs = reciter.moshaf
    .filter((moshaf) => isCompleteMoshaf(moshaf))
    .map(mapMoshaf)
    .filter((moshaf) => moshaf.surahIds.length === 114);

  if (completeMoshafs.length === 0) {
    throw new Error('Reciter does not have a complete moshaf');
  }

  const detail: ReciterDetail = {
    id: reciter.id,
    name: reciter.name,
    letter: reciter.letter,
    date: reciter.date,
    moshafs: completeMoshafs,
  };

  await writeCache(cacheKey, detail);
  return detail;
}

export function buildSurahAudioUrl(server: string, surahId: number) {
  return `${normalizeServerUrl(server)}${String(surahId).padStart(3, '0')}.mp3`;
}

export function getAvailableSurahOptions(surahIds: number[]) {
  return surahIds
    .map((id) => getSurahById(id))
    .filter((surah): surah is NonNullable<typeof surah> => Boolean(surah));
}
