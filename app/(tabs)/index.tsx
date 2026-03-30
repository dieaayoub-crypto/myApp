import { Link } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { CategoryCard } from '@/components/ui/category-card';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { categories } from '@/data';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/providers/app-provider';
import { getCategoryProgress, getFavoriteItems } from '@/utils/athkar';

export default function HomeScreen() {
  const { state } = useAppStore();
  const completedCount = Object.values(state.completedById).filter(Boolean).length;
  const favoritesCount = getFavoriteItems(state.favoriteById).length;

  return (
    <Screen>
      <ScreenHeader
        title="السلام عليكم"
        subtitle="ابدأ يومك بذكر يملأ القلب سكينة، وتابع تقدّمك في كل فئة بسهولة."
      />

      <SectionCard style={styles.heroCard}>
        <Text style={styles.heroTitle}>وردك اليومي</Text>
        <Text style={styles.heroText}>
          رحلة هادئة بين الأذكار الأساسية مع حفظ تقدّمك ومفضلاتك محليًا على جهازك.
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.statPill}>
            <Text style={styles.statValue}>{completedCount}</Text>
            <Text style={styles.statLabel}>المكتمل</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statValue}>{favoritesCount}</Text>
            <Text style={styles.statLabel}>المفضلة</Text>
          </View>
        </View>
      </SectionCard>

      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>الفئات الرئيسية</Text>
      </View>

      {categories.map((category) => {
        const progress = getCategoryProgress(category.slug, state.completedById);

        return (
          <CategoryCard
            key={category.slug}
            category={category}
            href={{ pathname: '/athkar/[slug]', params: { slug: category.slug } }}
            progress={progress.percentage}
            progressText={`${progress.completed} من ${progress.total} مكتمل`}
          />
        );
      })}

      <SectionCard>
        <Text style={styles.sectionTitle}>وصول سريع</Text>
        <Link href="/tasbeeh" style={styles.quickLink}>
          السبحة الرقمية
        </Link>
        <Link href="/search" style={styles.quickLink}>
          البحث في جميع الأذكار
        </Link>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: theme.colors.primary,
  },
  heroTitle: {
    fontFamily: theme.typography.display,
    fontSize: 28,
    color: theme.colors.card,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  heroText: {
    fontFamily: theme.typography.body,
    fontSize: 16,
    color: '#EAF6F1',
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 28,
  },
  statsRow: {
    flexDirection: 'row-reverse',
    gap: theme.spacing.sm,
  },
  statPill: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  statValue: {
    fontFamily: theme.typography.display,
    fontSize: 24,
    color: theme.colors.card,
    textAlign: 'center',
  },
  statLabel: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: '#EAF6F1',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  sectionTitleRow: {
    marginTop: theme.spacing.xs,
  },
  sectionTitle: {
    fontFamily: theme.typography.medium,
    fontSize: 21,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  quickLink: {
    fontFamily: theme.typography.medium,
    fontSize: 16,
    color: theme.colors.primary,
    textAlign: 'right',
    writingDirection: 'rtl',
    paddingVertical: theme.spacing.xs,
  },
});
