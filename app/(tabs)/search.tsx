import React, { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { AthkarCard } from '@/components/ui/athkar-card';
import { DecorativeSky } from '@/components/ui/decorative-sky';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/providers/app-provider';
import { searchAthkar } from '@/utils/athkar';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const { state, toggleCompleted, incrementRepetition, resetRepetition } = useAppStore();
  const results = searchAthkar(query);

  return (
    <Screen>
      <ScreenHeader
        title="البحث"
        subtitle="ابحث في العناوين أو نصوص الأذكار للوصول السريع لما تحتاجه."
      />

      <SectionCard style={styles.heroCard}>
        <DecorativeSky style={styles.heroSky} soft />
        <Text style={styles.heroTitle}>ابحث بسرعة</Text>
        <Text style={styles.heroText}>
          اكتب جزءًا من الذكر أو كلمة مفتاحية، وسنقرب لك النتائج فورًا بدون تعقيد.
        </Text>
      </SectionCard>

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
            repetitionProgress={state.repetitionProgressById[item.id] ?? 0}
            onToggleComplete={() => toggleCompleted(item.id)}
            onIncrementRepetition={() => incrementRepetition(item.id, item.repeat ?? 1)}
            onResetRepetition={() => resetRepetition(item.id)}
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    overflow: 'hidden',
  },
  heroSky: {
    top: -6,
  },
  heroTitle: {
    fontFamily: theme.typography.display,
    fontSize: 28,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  heroText: {
    fontFamily: theme.typography.body,
    fontSize: 15,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 28,
  },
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
