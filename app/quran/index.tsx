import { Link } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { getQuranSurahMetas } from '@/services/quran-service';

function toArabicNumber(value: number) {
  return new Intl.NumberFormat('ar-SA').format(value);
}

export default function QuranIndexScreen() {
  const [query, setQuery] = useState('');
  const chapters = useMemo(() => getQuranSurahMetas(), []);
  const filteredChapters = useMemo(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      return chapters;
    }

    return chapters.filter((chapter) => {
      const haystack = `${chapter.name} ${chapter.transliteration} ${chapter.id} ${toArabicNumber(chapter.id)}`;
      return haystack.toLowerCase().includes(trimmed.toLowerCase());
    });
  }, [chapters, query]);

  return (
    <Screen>
      <ScreenHeader
        title="القرآن الكريم"
        subtitle="فهرس السور لقراءة النص القرآني كاملًا بنص عثماني محفوظ محليًا."
        showBackButton
      />

      <SectionCard>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث باسم السورة أو رقمها"
          placeholderTextColor={theme.colors.textMuted}
          style={styles.input}
        />
        <Text style={styles.resultsLabel}>{filteredChapters.length} سورة</Text>
      </SectionCard>

      {filteredChapters.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title="لا توجد سورة مطابقة"
          description="جرّب اسمًا آخر أو ابحث برقم السورة للوصول إليها بسرعة."
        />
      ) : (
        filteredChapters.map((chapter) => (
          <Link
            key={chapter.id}
            href={{ pathname: '/quran/[id]', params: { id: String(chapter.id) } }}
            asChild>
            <Pressable style={styles.chapterCard}>
              <View style={styles.chapterNumberWrap}>
                <Text style={styles.chapterNumber}>{toArabicNumber(chapter.id)}</Text>
              </View>
              <View style={styles.chapterCopy}>
                <Text style={styles.chapterName}>{chapter.name}</Text>
                <Text style={styles.chapterMeta}>
                  {chapter.revelationType} • {toArabicNumber(chapter.ayahCount)} آية
                </Text>
              </View>
            </Pressable>
          </Link>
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
  chapterCard: {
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
  chapterNumberWrap: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumber: {
    fontFamily: theme.typography.display,
    fontSize: 18,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  chapterCopy: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  chapterName: {
    fontFamily: theme.typography.medium,
    fontSize: 25,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  chapterMeta: {
    fontFamily: theme.typography.body,
    fontSize: 14,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
