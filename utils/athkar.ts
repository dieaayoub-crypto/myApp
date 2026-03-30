import { athkarItems, categories, tasbeehPhrases } from '@/data';
import { AthkarItem, TasbeehPhrase } from '@/types/athkar';

export const normalizeArabic = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[ًٌٍَُِّْـ]/g, '')
    .replace(/[إأآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');

export const getAthkarByCategory = (categorySlug: string): AthkarItem[] =>
  athkarItems
    .filter((item) => item.categorySlug === categorySlug)
    .sort((first, second) => first.order - second.order);

export const getCategoryBySlug = (categorySlug: string) =>
  categories.find((category) => category.slug === categorySlug);

export const buildAthkarShareText = (item: AthkarItem) =>
  [item.title, item.text, item.note ? `ملاحظة: ${item.note}` : null]
    .filter(Boolean)
    .join('\n\n');

export const getCategoryProgress = (
  categorySlug: string,
  completedById: Record<string, boolean>,
) => {
  const categoryItems = getAthkarByCategory(categorySlug);
  const completedCount = categoryItems.filter((item) => completedById[item.id]).length;

  return {
    total: categoryItems.length,
    completed: completedCount,
    percentage: categoryItems.length === 0 ? 0 : completedCount / categoryItems.length,
  };
};

export const searchAthkar = (query: string) => {
  const normalizedQuery = normalizeArabic(query);

  if (!normalizedQuery) {
    return [];
  }

  return athkarItems.filter((item) => {
    const haystack = normalizeArabic(`${item.title} ${item.text} ${item.note ?? ''}`);
    return haystack.includes(normalizedQuery);
  });
};

export const getFavoriteItems = (favoriteById: Record<string, boolean>) =>
  athkarItems.filter((item) => favoriteById[item.id]);

export const getTasbeehPhrase = (selectedId: string, customText: string): TasbeehPhrase => {
  if (selectedId === 'custom') {
    return {
      id: 'custom',
      text: customText || 'ذكر مخصص',
    };
  }

  return tasbeehPhrases.find((phrase) => phrase.id === selectedId) ?? tasbeehPhrases[0];
};
