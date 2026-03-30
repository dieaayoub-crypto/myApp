import React from 'react';

import { Screen } from '@/components/layout/screen';
import { AthkarCard } from '@/components/ui/athkar-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useAppStore } from '@/providers/app-provider';
import { getFavoriteItems } from '@/utils/athkar';

export default function FavoritesScreen() {
  const { state, toggleCompleted, toggleFavorite } = useAppStore();
  const favoriteItems = getFavoriteItems(state.favoriteById);

  return (
    <Screen>
      <ScreenHeader
        title="المفضلة"
        subtitle="كل الأذكار التي اخترت الاحتفاظ بها للوصول السريع لاحقًا."
      />

      {favoriteItems.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="لا توجد عناصر مفضلة بعد"
          description="أضف أي ذكر إلى المفضلة من داخل بطاقته ليظهر هنا مباشرة."
        />
      ) : (
        favoriteItems.map((item) => (
          <AthkarCard
            key={item.id}
            item={item}
            fontScale={state.fontScale}
            isCompleted={Boolean(state.completedById[item.id])}
            isFavorite={Boolean(state.favoriteById[item.id])}
            onToggleComplete={() => toggleCompleted(item.id)}
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        ))
      )}
    </Screen>
  );
}
