import { Link } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { DecorativeSky } from '@/components/ui/decorative-sky';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { getHadithCategories } from '@/services/hadith-library';
import { HadithCategory } from '@/types/hadith';

function toArabicNumber(value: number) {
  return new Intl.NumberFormat('ar-SA').format(value);
}

export default function HadithLibraryScreen() {
  const [categories, setCategories] = useState<HadithCategory[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadCategories(forceRefresh = false) {
    try {
      setError(null);
      if (forceRefresh) {
        setLoading(true);
      }

      setCategories(await getHadithCategories(forceRefresh));
    } catch {
      setError('تعذر تحميل مكتبة الحديث الآن. حاول مرة أخرى بعد قليل.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    if (!trimmed) {
      return categories;
    }

    return categories.filter((category) =>
      `${category.title} ${category.description ?? ''}`.toLowerCase().includes(trimmed),
    );
  }, [categories, query]);

  return (
    <Screen>
      <ScreenHeader
        title="مكتبة الحديث"
        subtitle="مكتبة مرتبة حسب الأبواب من HadeethEnc مع حفظ محلي للبيانات بعد تحميلها."
        showBackButton
      />

      <SectionCard style={styles.heroCard}>
        <DecorativeSky style={styles.heroSky} soft />
        <Text style={styles.heroEyebrow}>مصدر موثوق</Text>
        <Text style={styles.heroTitle}>الأحاديث المنظمة</Text>
        <Text style={styles.heroText}>
          تصفّح الأحاديث حسب الأبواب الرئيسية، ثم افتح النص الكامل مع الشرح والفوائد عندما تكون متاحة.
        </Text>
      </SectionCard>

      <SectionCard>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث باسم الباب"
          placeholderTextColor={theme.colors.textMuted}
          style={styles.input}
        />
        {!loading ? <Text style={styles.resultsLabel}>{filteredCategories.length} باب</Text> : null}
      </SectionCard>

      {loading ? (
        <SectionCard style={styles.centerCard}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={styles.helperText}>جار تحميل أبواب الحديث...</Text>
        </SectionCard>
      ) : error ? (
        <SectionCard style={styles.centerCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => loadCategories(true)} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
          </Pressable>
        </SectionCard>
      ) : filteredCategories.length === 0 ? (
        <EmptyState
          icon="library-outline"
          title="لا توجد نتائج"
          description="جرّب اسم باب آخر أو امسح البحث لعرض جميع الأبواب."
        />
      ) : (
        filteredCategories.map((category) => (
          <Link
            key={category.id}
            href={{ pathname: '/hadith/[slug]', params: { slug: category.id } }}
            asChild>
            <Pressable style={styles.categoryCard}>
              <View style={[styles.categoryIconWrap, { backgroundColor: `${category.accent}1A` }]}>
                <View style={[styles.categoryAccent, { backgroundColor: category.accent }]} />
              </View>
              <View style={styles.categoryCopy}>
                <Text style={styles.categoryTitle}>{category.title}</Text>
                <Text style={styles.categoryDescription}>{category.description}</Text>
                <Text style={styles.categoryMeta}>{toArabicNumber(category.itemCount)} حديث</Text>
              </View>
            </Pressable>
          </Link>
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
  heroEyebrow: {
    alignSelf: 'flex-start',
    fontFamily: theme.typography.medium,
    fontSize: 13,
    color: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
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
  },
  heroText: {
    fontFamily: theme.typography.body,
    fontSize: 16,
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
  centerCard: {
    alignItems: 'center',
  },
  helperText: {
    fontFamily: theme.typography.body,
    fontSize: 15,
    color: theme.colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  errorText: {
    fontFamily: theme.typography.body,
    fontSize: 15,
    color: theme.colors.danger,
    textAlign: 'center',
    writingDirection: 'rtl',
    lineHeight: 26,
  },
  retryButton: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.pill,
  },
  retryButtonText: {
    fontFamily: theme.typography.medium,
    fontSize: 14,
    color: theme.colors.card,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  categoryCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: theme.spacing.md,
    ...theme.shadow,
  },
  categoryIconWrap: {
    width: 54,
    height: 54,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryAccent: {
    width: 18,
    height: 18,
    borderRadius: theme.radius.pill,
  },
  categoryCopy: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  categoryTitle: {
    fontFamily: theme.typography.display,
    fontSize: 24,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  categoryDescription: {
    fontFamily: theme.typography.body,
    fontSize: 15,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 25,
  },
  categoryMeta: {
    fontFamily: theme.typography.medium,
    fontSize: 13,
    color: theme.colors.primary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
