import React from 'react';
import { Text } from 'react-native';

import { AthkarCard } from '@/components/ui/athkar-card';
import { EmptyState } from '@/components/ui/empty-state';
import { ProgressBar } from '@/components/ui/progress-bar';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { Screen } from '@/components/layout/screen';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/providers/app-provider';
import { getAthkarByCategory, getCategoryBySlug, getCategoryProgress } from '@/utils/athkar';

interface AthkarCategoryScreenProps {
  categorySlug: string;
}

export function AthkarCategoryScreen({ categorySlug }: AthkarCategoryScreenProps) {
  const { state, toggleCompleted, incrementRepetition, resetRepetition } = useAppStore();
  const category = getCategoryBySlug(categorySlug);
  const items = getAthkarByCategory(categorySlug);
  const progress = getCategoryProgress(categorySlug, state.completedById);

  if (!category) {
    return (
      <Screen>
        <ScreenHeader title="القسم غير موجود" subtitle="تعذر العثور على هذه الفئة." showBackButton />
        <EmptyState
          icon="alert-circle-outline"
          title="القسم غير متاح"
          description="ربما تغير الرابط أو لم تعد هذه الفئة موجودة في البيانات المحلية."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title={category.title} subtitle={category.description} showBackButton />

      <SectionCard>
        <Text
          style={{
            fontFamily: theme.typography.medium,
            fontSize: 18,
            color: theme.colors.text,
            textAlign: 'right',
            writingDirection: 'rtl',
          }}>
          التقدّم في هذه الفئة
        </Text>
        <ProgressBar
          value={progress.percentage}
          label={`${progress.completed} من ${progress.total} ذكر مكتمل`}
        />
      </SectionCard>

      {items.map((item) => (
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
      ))}
    </Screen>
  );
}
