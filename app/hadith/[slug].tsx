import { Link, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { getHadithCategoryById, getHadithItemsByCategory } from '@/services/hadith-library';
import { HadithCategory, HadithItem, HadithListMeta } from '@/types/hadith';

export default function HadithCategoryScreen() {
  const params = useLocalSearchParams<{ slug?: string }>();
  const categoryId = useMemo(() => params.slug ?? null, [params.slug]);

  const [category, setCategory] = useState<HadithCategory | null>(null);
  const [items, setItems] = useState<HadithItem[]>([]);
  const [meta, setMeta] = useState<HadithListMeta | null>(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCategoryData = useCallback(
    async (nextPage = 1, append = false) => {
      if (!categoryId) {
        return;
      }

      try {
        setError(null);
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        const [nextCategory, response] = await Promise.all([
          getHadithCategoryById(categoryId),
          getHadithItemsByCategory(categoryId, nextPage, 20),
        ]);

        setCategory(nextCategory);
        setMeta(response.meta);
        setPage(nextPage);
        setItems((current) => (append ? [...current, ...response.items] : response.items));
      } catch {
        setError('تعذر تحميل أحاديث هذا الباب الآن. حاول مرة أخرى بعد قليل.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [categoryId],
  );

  useEffect(() => {
    setItems([]);
    setPage(1);
    loadCategoryData(1, false);
  }, [categoryId, loadCategoryData]);

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    if (!trimmed) {
      return items;
    }

    return items.filter((item) => item.title.toLowerCase().includes(trimmed));
  }, [items, query]);

  const canLoadMore = meta ? page < meta.lastPage : false;

  return (
    <Screen>
      <ScreenHeader
        title={category?.title ?? 'باب الحديث'}
        subtitle={category?.description ?? 'أحاديث مرتبة داخل هذا الباب مع تحميل تدريجي.'}
        showBackButton
        fallbackHref="/hadith"
      />

      <SectionCard>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث في العناوين المحملة"
          placeholderTextColor={theme.colors.textMuted}
          style={styles.input}
        />
        {meta ? <Text style={styles.resultsLabel}>{meta.totalItems} حديث في هذا الباب</Text> : null}
      </SectionCard>

      {loading ? (
        <SectionCard style={styles.centerCard}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={styles.helperText}>جار تحميل الأحاديث...</Text>
        </SectionCard>
      ) : error ? (
        <SectionCard style={styles.centerCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => loadCategoryData(1, false)} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
          </Pressable>
        </SectionCard>
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="لا توجد نتائج"
          description="جرّب كلمة أخرى أو امسح البحث لعرض جميع العناوين المحملة."
        />
      ) : (
        <>
          {filteredItems.map((item) => (
            <Link
              key={item.id}
              href={{ pathname: '/hadith/item/[id]', params: { id: item.id } }}
              asChild>
              <Pressable style={styles.itemCard}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemMeta}>اضغط لفتح نص الحديث والشرح والفوائد</Text>
              </Pressable>
            </Link>
          ))}

          {canLoadMore ? (
            <Pressable
              onPress={() => loadCategoryData(page + 1, true)}
              style={styles.loadMoreButton}
              disabled={loadingMore}>
              <Text style={styles.loadMoreText}>{loadingMore ? 'جار التحميل...' : 'تحميل المزيد'}</Text>
            </Pressable>
          ) : null}
        </>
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
  itemCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: theme.spacing.xs,
    ...theme.shadow,
  },
  itemTitle: {
    fontFamily: theme.typography.medium,
    fontSize: 18,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 30,
  },
  itemMeta: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  loadMoreButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 14,
  },
  loadMoreText: {
    fontFamily: theme.typography.medium,
    fontSize: 15,
    color: theme.colors.primary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
