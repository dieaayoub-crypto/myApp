import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { CategoryCard } from '@/components/ui/category-card';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { categories } from '@/data';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/providers/app-provider';
import { getCategoryProgress, getCompletedItemsCount } from '@/utils/athkar';

export default function HomeScreen() {
  const { state } = useAppStore();
  const completedCount = getCompletedItemsCount(state.completedById);
  const mainSections = [
    { href: '/quran', label: 'القرآن الكريم', icon: 'book-outline', tint: '#7D9151' },
    { href: '/hadith', label: 'مكتبة الحديث', icon: 'library-outline', tint: '#D88F3D' },
    { href: '/prayer-times', label: 'مواقيت الصلاة', icon: 'time-outline', tint: '#2E7C6C' },
    { href: '/reciters', label: 'القراء', icon: 'headset-outline', tint: '#BD6A5D' },
    { href: '/qibla', label: 'القِبلة', icon: 'navigate-outline', tint: '#6C63A8' },
  ] as const;
  const tools = [
    { href: '/tasbeeh', label: 'السبحة الرقمية', icon: 'sparkles-outline', tint: '#C48B31' },
    { href: '/search', label: 'البحث', icon: 'search-outline', tint: '#4C6D8A' },
    { href: '/settings', label: 'الإعدادات', icon: 'options-outline', tint: '#7A7D84' },
  ] as const;

  return (
    <Screen>
      <ScreenHeader
        title="جميع الأذكار"
        subtitle="تصفّح فئات الأذكار والأدعية الإسلامية، وتابع تقدّمك في كل فئة بهدوء ووضوح."
      />

      <SectionCard style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>أذكار المسلم</Text>
        <Text style={styles.heroTitle}>مكتبة يومية مرتبة للأذكار والأدعية</Text>
        <Text style={styles.heroText}>
          وصول سريع إلى أذكار الصباح والمساء والنوم وما بعد الصلاة، مع القرآن والحديث ومواقيت الصلاة في مكان واحد.
        </Text>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatNumber}>{categories.length}</Text>
            <Text style={styles.heroStatLabel}>فئة رئيسية</Text>
          </View>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatNumber}>{completedCount}</Text>
            <Text style={styles.heroStatLabel}>ذكر مكتمل</Text>
          </View>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatNumber}>RTL</Text>
            <Text style={styles.heroStatLabel}>تجربة عربية كاملة</Text>
          </View>
        </View>
      </SectionCard>

      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>فئات الأذكار</Text>
        <Text style={styles.sectionHint}>اختر الفئة التي تريد قراءتها أو متابعة إنجازك فيها</Text>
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
        <Text style={styles.sectionTitle}>الأقسام الرئيسية</Text>
        <View style={styles.quickGrid}>
          {mainSections.map((action) => (
            <Link key={action.href} href={action.href as never} asChild>
              <Pressable style={styles.quickCard}>
                <View style={[styles.quickIconWrap, { backgroundColor: `${action.tint}18` }]}>
                  <Ionicons name={action.icon as never} size={20} color={action.tint} />
                </View>
                <Text style={styles.quickCardText}>{action.label}</Text>
              </Pressable>
            </Link>
          ))}
        </View>
      </SectionCard>

      <SectionCard>
        <Text style={styles.sectionTitle}>الأدوات والتطبيق</Text>
        <View style={styles.toolsList}>
          {tools.map((tool) => (
            <Link key={tool.href} href={tool.href as never} asChild>
              <Pressable style={styles.toolRow}>
                <View style={styles.toolTextWrap}>
                  <Text style={styles.toolTitle}>{tool.label}</Text>
                </View>
                <View style={[styles.toolIconWrap, { backgroundColor: `${tool.tint}18` }]}>
                  <Ionicons name={tool.icon as never} size={18} color={tool.tint} />
                </View>
              </Pressable>
            </Link>
          ))}
        </View>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: theme.colors.card,
    gap: theme.spacing.md,
  },
  heroEyebrow: {
    alignSelf: 'flex-end',
    fontFamily: theme.typography.medium,
    fontSize: 13,
    color: theme.colors.primary,
    backgroundColor: theme.colors.highlight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  heroTitle: {
    fontFamily: theme.typography.display,
    fontSize: 30,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 46,
  },
  heroText: {
    fontFamily: theme.typography.body,
    fontSize: 15,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 28,
  },
  heroStats: {
    flexDirection: 'row-reverse',
    gap: theme.spacing.sm,
  },
  heroStat: {
    flex: 1,
    backgroundColor: theme.colors.searchBackground,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  heroStatNumber: {
    fontFamily: theme.typography.display,
    fontSize: 22,
    color: theme.colors.secondary,
    textAlign: 'center',
  },
  heroStatLabel: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  sectionTitleRow: {
    marginTop: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  sectionTitle: {
    fontFamily: theme.typography.medium,
    fontSize: 20,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sectionHint: {
    fontFamily: theme.typography.body,
    fontSize: 14,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  quickGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  quickCard: {
    width: '48%',
    backgroundColor: theme.colors.searchBackground,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.sm,
    justifyContent: 'center',
  },
  quickIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickCardText: {
    fontFamily: theme.typography.medium,
    fontSize: 15,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  toolsList: {
    gap: theme.spacing.sm,
  },
  toolRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 22,
    backgroundColor: theme.colors.searchBackground,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 14,
  },
  toolTextWrap: {
    flex: 1,
  },
  toolTitle: {
    fontFamily: theme.typography.medium,
    fontSize: 15,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  toolIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
