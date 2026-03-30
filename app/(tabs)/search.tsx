import React, { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { AthkarCard } from '@/components/ui/athkar-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/providers/app-provider';
import { searchAthkar } from '@/utils/athkar';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const { state, toggleCompleted, toggleFavorite } = useAppStore();
  const results = searchAthkar(query);

  return (
    <Screen>
      <ScreenHeader
        title="البحث"
        subtitle="ابحث في العناوين أو نصوص الأذكار للوصول السريع لما تحتاجه."
      />

      <SectionCard>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث عن ذكر أو كلمة..."
          placeholderTextColor={theme.colors.textMuted}
          style={styles.input}
        />
        {query.trim() ? <Text style={styles.resultsLabel}>{results.length} نتيجة</Text> : null}
      </SectionCard>

      {!query.trim() ? (
        <EmptyState
          icon="search-outline"
          title="ابدأ الكتابة للبحث"
          description="يمكنك البحث باسم الذكر أو بجزء من النص للوصول السريع إلى أي عنصر."
        />
      ) : results.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="لا توجد نتائج"
          description="جرّب كلمة أخرى أو ابحث بجزء مختلف من النص."
        />
      ) : (
        results.map((item) => (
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

const styles = StyleSheet.create({
  input: {
    backgroundColor: theme.colors.searchBackground,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 16,
    fontFamily: theme.typography.body,
    fontSize: 17,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  resultsLabel: {
    fontFamily: theme.typography.body,
    color: theme.colors.textMuted,
    fontSize: 13,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
