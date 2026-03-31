import { Link } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { DecorativeSky } from '@/components/ui/decorative-sky';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { getReciters } from '@/services/reciters-api';
import { ReciterSummary } from '@/types/reciters';

export default function RecitersScreen() {
  const [reciters, setReciters] = useState<ReciterSummary[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadReciters(forceRefresh = false) {
    try {
      setError(null);
      if (forceRefresh) {
        setLoading(true);
      }

      setReciters(await getReciters(forceRefresh));
    } catch {
      setError('تعذر تحميل قائمة القراء الآن. حاول مرة أخرى بعد قليل.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReciters();
  }, []);

  const filteredReciters = useMemo(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      return reciters;
    }

    return reciters.filter((reciter) => {
      const haystack = `${reciter.name} ${reciter.moshafName}`;
      return haystack.includes(trimmed);
    });
  }, [query, reciters]);

  return (
    <Screen>
      <ScreenHeader
        title="القراء"
        subtitle="استمع إلى السور بصوت قرّاء متعددين مع قائمة عربية واضحة وتشغيل مباشر داخل التطبيق."
        showBackButton
      />

      <SectionCard style={styles.heroCard}>
        <DecorativeSky style={styles.heroSky} soft />
        <Text style={styles.heroEyebrow}>تلاوات مباشرة</Text>
        <Text style={styles.heroTitle}>اختر القارئ</Text>
        <Text style={styles.heroText}>
          ابحث باسم القارئ، ثم افتح صفحته لاختيار الرواية والسور المتاحة والتشغيل الصوتي.
        </Text>
      </SectionCard>

      <SectionCard>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث باسم القارئ"
          placeholderTextColor={theme.colors.textMuted}
          style={styles.input}
        />
        {!loading ? <Text style={styles.resultsLabel}>{filteredReciters.length} قارئ</Text> : null}
      </SectionCard>

      {loading ? (
        <SectionCard style={styles.centerCard}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={styles.helperText}>جار تحميل القراء...</Text>
        </SectionCard>
      ) : error ? (
        <SectionCard style={styles.centerCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => loadReciters(true)} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
          </Pressable>
        </SectionCard>
      ) : filteredReciters.length === 0 ? (
        <EmptyState
          icon="headset-outline"
          title="لا توجد نتائج"
          description="جرّب اسم قارئ مختلف أو امسح البحث لعرض القائمة كاملة."
        />
      ) : (
        filteredReciters.map((reciter) => (
          <Link
            key={reciter.id}
            href={{ pathname: '/reciters/[id]', params: { id: String(reciter.id) } }}
            asChild>
            <Pressable style={styles.reciterCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{reciter.letter}</Text>
              </View>
              <View style={styles.reciterCopy}>
                <Text style={styles.reciterName}>{reciter.name}</Text>
                <Text style={styles.reciterMeta}>{reciter.moshafName}</Text>
                <Text style={styles.reciterMeta}>السور المتاحة: {reciter.surahTotal}</Text>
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
  reciterCard: {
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
  avatar: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: theme.typography.display,
    fontSize: 24,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  reciterCopy: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  reciterName: {
    fontFamily: theme.typography.display,
    fontSize: 24,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  reciterMeta: {
    fontFamily: theme.typography.body,
    fontSize: 14,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
