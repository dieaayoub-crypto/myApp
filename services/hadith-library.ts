import AsyncStorage from '@react-native-async-storage/async-storage';

import { storageKeys } from '@/constants/storage';
import { hadithCategoryFallbacks } from '@/data/hadith-library';
import { HadithCategory, HadithDetail, HadithItem, HadithListMeta, HadithWordMeaning } from '@/types/hadith';

const HADEETH_ENC_BASE_URL = 'https://hadeethenc.com/api/v1';

type HadeethEncCategoryResponse = {
  id: string;
  title: string;
  hadeeths_count: string;
  parent_id: string | null;
};

type HadeethEncListResponse = {
  data: Array<{
    id: string;
    title: string;
    translations: string[];
  }>;
  meta: {
    current_page: string;
    last_page: number;
    total_items: number;
    per_page: string;
  };
};

type HadeethEncDetailResponse = {
  id: string;
  title: string;
  hadeeth: string;
  attribution: string;
  grade: string;
  explanation: string;
  hints: string[];
  reference: string;
  hadeeth_intro?: string;
  words_meanings: Array<{ word: string; meaning: string }>;
  categories: string[];
  translations: string[];
};

function parseCount(value: string | number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function mapCategory(category: HadeethEncCategoryResponse): HadithCategory {
  const fallback = hadithCategoryFallbacks.find((item) => item.id === category.id);

  return {
    id: category.id,
    title: category.title,
    description: fallback?.description,
    accent: fallback?.accent ?? '#B8873C',
    icon: fallback?.icon ?? 'library-outline',
    itemCount: parseCount(category.hadeeths_count),
  };
}

function mapListItem(item: HadeethEncListResponse['data'][number]): HadithItem {
  return {
    id: item.id,
    title: item.title,
    translations: item.translations ?? [],
  };
}

function mapWordsMeanings(words: HadeethEncDetailResponse['words_meanings']): HadithWordMeaning[] {
  if (!Array.isArray(words)) {
    return [];
  }

  return words.filter((entry) => entry.word && entry.meaning);
}

function mapDetail(detail: HadeethEncDetailResponse): HadithDetail {
  return {
    id: detail.id,
    title: detail.title,
    hadeeth: detail.hadeeth,
    attribution: detail.attribution,
    grade: detail.grade,
    explanation: detail.explanation,
    hints: Array.isArray(detail.hints) ? detail.hints : [],
    reference: detail.reference,
    hadeethIntro: detail.hadeeth_intro,
    wordsMeanings: mapWordsMeanings(detail.words_meanings),
    categories: Array.isArray(detail.categories) ? detail.categories : [],
    translations: Array.isArray(detail.translations) ? detail.translations : [],
  };
}

async function requestJson<T>(path: string) {
  const response = await fetch(`${HADEETH_ENC_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function getHadithCategories(forceRefresh = false) {
  if (!forceRefresh) {
    const cached = await AsyncStorage.getItem(storageKeys.hadithCategories);
    if (cached) {
      try {
        return JSON.parse(cached) as HadithCategory[];
      } catch {
        await AsyncStorage.removeItem(storageKeys.hadithCategories);
      }
    }
  }

  try {
    const response = await requestJson<HadeethEncCategoryResponse[]>('/categories/roots/?language=ar');
    const categories = response.map(mapCategory);
    await AsyncStorage.setItem(storageKeys.hadithCategories, JSON.stringify(categories));
    return categories;
  } catch {
    return hadithCategoryFallbacks;
  }
}

export async function getHadithCategoryById(id: string) {
  const categories = await getHadithCategories();
  return categories.find((category) => category.id === id) ?? null;
}

export async function getHadithItemsByCategory(categoryId: string, page = 1, perPage = 20) {
  const cacheKey = storageKeys.hadithCategoryPage(categoryId, page);
  const cached = await AsyncStorage.getItem(cacheKey);

  if (cached) {
    try {
      return JSON.parse(cached) as { items: HadithItem[]; meta: HadithListMeta };
    } catch {
      await AsyncStorage.removeItem(cacheKey);
    }
  }

  const response = await requestJson<HadeethEncListResponse>(
    `/hadeeths/list/?category_id=${categoryId}&language=ar&page=${page}&per_page=${perPage}`,
  );

  const result = {
    items: response.data.map(mapListItem),
    meta: {
      currentPage: parseCount(response.meta.current_page),
      lastPage: parseCount(response.meta.last_page),
      totalItems: parseCount(response.meta.total_items),
      perPage: parseCount(response.meta.per_page),
    },
  };

  await AsyncStorage.setItem(cacheKey, JSON.stringify(result));
  return result;
}

export async function getHadithItemById(id: string) {
  const cacheKey = storageKeys.hadithItem(id);
  const cached = await AsyncStorage.getItem(cacheKey);

  if (cached) {
    try {
      return JSON.parse(cached) as HadithDetail;
    } catch {
      await AsyncStorage.removeItem(cacheKey);
    }
  }

  const response = await requestJson<HadeethEncDetailResponse>(`/hadeeths/one/?id=${id}&language=ar`);
  const result = mapDetail(response);
  await AsyncStorage.setItem(cacheKey, JSON.stringify(result));
  return result;
}
