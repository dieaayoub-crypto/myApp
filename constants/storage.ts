export const storageKeys = {
  appState: '@athkar-app/state',
  reciters: '@athkar-app/reciters-v2',
  reciter: (id: number) => `@athkar-app/reciter-v2/${id}`,
  hadithCategories: '@athkar-app/hadith-categories-v1',
  hadithCategoryPage: (categoryId: string, page: number) =>
    `@athkar-app/hadith-category-v1/${categoryId}/${page}`,
  hadithItem: (id: string) => `@athkar-app/hadith-item-v1/${id}`,
};
