import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { getNextPrayer, getTodayPrayerTimes } from '@/services/prayer-times';
import { PrayerTimesResult } from '@/types/prayer-times';

function toArabicNumber(value: string) {
  return value.replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
}

export default function PrayerTimesScreen() {
  const [data, setData] = useState<PrayerTimesResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadPrayerTimes() {
    try {
      setLoading(true);
      setError(null);
      setData(await getTodayPrayerTimes());
    } catch (err) {
      if (err instanceof Error && err.message === 'permission-denied') {
        setError('نحتاج إذن الموقع لعرض مواقيت الصلاة بحسب موقعك الحالي.');
      } else {
        setError('تعذر تحميل مواقيت الصلاة الآن. حاول مرة أخرى بعد قليل.');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPrayerTimes();
  }, []);

  const nextPrayer = useMemo(() => (data ? getNextPrayer(data.timings) : null), [data]);

  return (
    <Screen>
      <ScreenHeader
        title="مواقيت الصلاة"
        subtitle="مواقيت اليوم حسب موقعك الحالي مع طريقة أم القرى."
        showBackButton
      />

      {loading ? (
        <SectionCard style={styles.centerCard}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={styles.helperText}>جار تحميل مواقيت الصلاة...</Text>
        </SectionCard>
      ) : error ? (
        <SectionCard style={styles.centerCard}>
          <EmptyState icon="time-outline" title="تعذر عرض المواقيت" description={error} />
          <Pressable onPress={loadPrayerTimes} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
          </Pressable>
        </SectionCard>
      ) : !data ? (
        <EmptyState icon="time-outline" title="لا توجد بيانات" description="لم نتمكن من جلب المواقيت الآن." />
      ) : (
        <>
          <SectionCard style={styles.heroCard}>
            <Text style={styles.location}>{data.locationLabel}</Text>
            <Text style={styles.hijriDate}>{data.hijriDate}</Text>
            <Text style={styles.readableDate}>{data.readableDate}</Text>
            <Text style={styles.methodLabel}>{data.methodLabel}</Text>
          </SectionCard>

          {nextPrayer ? (
            <SectionCard style={styles.nextPrayerCard}>
              <Text style={styles.nextPrayerLabel}>الصلاة القادمة</Text>
              <Text style={styles.nextPrayerName}>{nextPrayer.label}</Text>
              <Text style={styles.nextPrayerTime}>{toArabicNumber(nextPrayer.value)}</Text>
            </SectionCard>
          ) : null}

          {data.timings.map((prayer) => (
            <SectionCard key={prayer.key} style={styles.prayerCard}>
              <View style={styles.prayerRow}>
                <Text style={styles.prayerTime}>{toArabicNumber(prayer.value)}</Text>
                <Text style={styles.prayerName}>{prayer.label}</Text>
              </View>
            </SectionCard>
          ))}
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
  heroCard: {
    alignItems: 'center',
  },
  location: {
    fontFamily: theme.typography.display,
    fontSize: 28,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  hijriDate: {
    fontFamily: theme.typography.medium,
    fontSize: 16,
    color: theme.colors.primary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  readableDate: {
    fontFamily: theme.typography.body,
    fontSize: 15,
    color: theme.colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  methodLabel: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  nextPrayerCard: {
    alignItems: 'center',
    backgroundColor: theme.colors.primarySoft,
  },
  nextPrayerLabel: {
    fontFamily: theme.typography.body,
    fontSize: 14,
    color: theme.colors.secondary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  nextPrayerName: {
    fontFamily: theme.typography.display,
    fontSize: 30,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  nextPrayerTime: {
    fontFamily: theme.typography.medium,
    fontSize: 22,
    color: theme.colors.primary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  prayerCard: {
    paddingVertical: theme.spacing.md,
  },
  prayerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prayerName: {
    fontFamily: theme.typography.medium,
    fontSize: 19,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  prayerTime: {
    fontFamily: theme.typography.display,
    fontSize: 22,
    color: theme.colors.primary,
    textAlign: 'left',
  },
});
