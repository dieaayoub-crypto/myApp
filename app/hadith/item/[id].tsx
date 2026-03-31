import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { getHadithItemById } from '@/services/hadith-library';
import { HadithDetail } from '@/types/hadith';

export default function HadithDetailsScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const hadithId = useMemo(() => params.id ?? null, [params.id]);

  const [hadith, setHadith] = useState<HadithDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadItem() {
      if (!hadithId) {
        setLoading(false);
        return;
      }

      try {
        setError(null);
        setLoading(true);
        setHadith(await getHadithItemById(hadithId));
      } catch {
        setError('تعذر تحميل هذا الحديث الآن. حاول مرة أخرى بعد قليل.');
      } finally {
        setLoading(false);
      }
    }

    loadItem();
  }, [hadithId]);

  return (
    <Screen>
      <ScreenHeader
        title={hadith?.title ?? 'الحديث'}
        subtitle={hadith ? `${hadith.grade} • ${hadith.attribution}` : undefined}
        showBackButton
        fallbackHref="/hadith"
      />

      {loading ? (
        <SectionCard style={styles.centerCard}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={styles.helperText}>جار تحميل نص الحديث...</Text>
        </SectionCard>
      ) : error ? (
        <EmptyState icon="document-text-outline" title="تعذر تحميل الحديث" description={error} />
      ) : !hadith ? (
        <EmptyState
          icon="document-text-outline"
          title="الحديث غير موجود"
          description="لم نتمكن من العثور على هذا الحديث داخل المكتبة."
        />
      ) : (
        <>
          <SectionCard>
            <Text style={styles.hadithText}>{hadith.hadeeth}</Text>
          </SectionCard>

          {hadith.explanation ? (
            <SectionCard>
              <Text style={styles.sectionTitle}>الشرح</Text>
              <Text style={styles.bodyText}>{hadith.explanation}</Text>
            </SectionCard>
          ) : null}

          {hadith.hints.length > 0 ? (
            <SectionCard>
              <Text style={styles.sectionTitle}>الفوائد</Text>
              {hadith.hints.map((hint, index) => (
                <View key={`${hadith.id}-hint-${index}`} style={styles.hintRow}>
                  <Text style={styles.hintBullet}>•</Text>
                  <Text style={styles.hintText}>{hint}</Text>
                </View>
              ))}
            </SectionCard>
          ) : null}

          {hadith.wordsMeanings.length > 0 ? (
            <SectionCard>
              <Text style={styles.sectionTitle}>معاني الكلمات</Text>
              {hadith.wordsMeanings.map((word) => (
                <View key={`${hadith.id}-${word.word}`} style={styles.metaRow}>
                  <Text style={styles.metaLabel}>{word.word}</Text>
                  <Text style={styles.metaValue}>{word.meaning}</Text>
                </View>
              ))}
            </SectionCard>
          ) : null}

          <SectionCard>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>الحكم</Text>
              <Text style={styles.metaValue}>{hadith.grade}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>التخريج</Text>
              <Text style={styles.metaValue}>{hadith.reference}</Text>
            </View>
          </SectionCard>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  hadithText: {
    fontFamily: theme.typography.body,
    fontSize: 20,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 38,
  },
  sectionTitle: {
    fontFamily: theme.typography.medium,
    fontSize: 16,
    color: theme.colors.primary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  bodyText: {
    fontFamily: theme.typography.body,
    fontSize: 16,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 30,
  },
  hintRow: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
  },
  hintBullet: {
    fontFamily: theme.typography.medium,
    fontSize: 18,
    color: theme.colors.primary,
    lineHeight: 28,
  },
  hintText: {
    flex: 1,
    fontFamily: theme.typography.body,
    fontSize: 15,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 28,
  },
  metaRow: {
    gap: 6,
  },
  metaLabel: {
    fontFamily: theme.typography.medium,
    fontSize: 13,
    color: theme.colors.primary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  metaValue: {
    fontFamily: theme.typography.body,
    fontSize: 15,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 28,
  },
});
