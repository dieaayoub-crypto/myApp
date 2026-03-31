import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { getQiblaBearing, getQiblaTurnDirection, normalizeDegrees } from '@/services/qibla';

function toArabicNumber(value: number) {
  return new Intl.NumberFormat('ar-SA', { maximumFractionDigits: 0 }).format(value);
}

export default function QiblaScreen() {
  const [loading, setLoading] = useState(true);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [qiblaBearing, setQiblaBearing] = useState<number | null>(null);

  const loadQibla = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setPermissionGranted(false);
        setError('نحتاج إذن الموقع لمعرفة اتجاه القبلة بدقة على جهازك.');
        return;
      }

      setPermissionGranted(true);

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const nextBearing = getQiblaBearing(position.coords.latitude, position.coords.longitude);
      setQiblaBearing(nextBearing);

      const initialHeading = await Location.getHeadingAsync();
      const initialDirection = initialHeading.trueHeading >= 0 ? initialHeading.trueHeading : initialHeading.magHeading;
      setHeading(normalizeDegrees(initialDirection));
    } catch {
      setError('تعذر تحديد اتجاه القبلة الآن. تأكد من تفعيل الموقع والبوصلة ثم حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQibla();
  }, [loadQibla]);

  useEffect(() => {
    if (!permissionGranted) {
      return;
    }

    let subscription: Location.LocationSubscription | null = null;

    Location.watchHeadingAsync((value) => {
      const nextDirection = value.trueHeading >= 0 ? value.trueHeading : value.magHeading;
      setHeading(normalizeDegrees(nextDirection));
    })
      .then((result) => {
        subscription = result;
      })
      .catch(() => {
        setError('تعذر متابعة اتجاه الجهاز لحظيًا. يمكنك إعادة المحاولة.');
      });

    return () => {
      subscription?.remove();
    };
  }, [permissionGranted]);

  const rotation = useMemo(() => {
    if (heading === null || qiblaBearing === null) {
      return 0;
    }

    return normalizeDegrees(qiblaBearing - heading);
  }, [heading, qiblaBearing]);

  const guidance = useMemo(() => {
    if (heading === null || qiblaBearing === null) {
      return null;
    }

    return getQiblaTurnDirection(heading, qiblaBearing);
  }, [heading, qiblaBearing]);

  return (
    <Screen>
      <ScreenHeader
        title="القِبلة"
        subtitle="وجّه جهازك حتى يستقر السهم الذهبي على اتجاه القبلة."
        showBackButton
      />

      {loading ? (
        <SectionCard style={styles.centerCard}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={styles.helperText}>جار تحديد الموقع واتجاه الجهاز...</Text>
        </SectionCard>
      ) : error && !permissionGranted ? (
        <SectionCard style={styles.centerCard}>
          <EmptyState
            icon="compass-outline"
            title="تعذر تشغيل القِبلة"
            description={error}
          />
          <Pressable onPress={loadQibla} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>محاولة مرة أخرى</Text>
          </Pressable>
        </SectionCard>
      ) : error ? (
        <SectionCard style={styles.centerCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={loadQibla} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>إعادة التحديد</Text>
          </Pressable>
        </SectionCard>
      ) : (
        <>
          <SectionCard style={styles.compassCard}>
            <Text style={styles.compassTitle}>اتجاه القبلة</Text>
            <View style={styles.compassWrap}>
              <View style={styles.compassRing}>
                <Text style={[styles.compassLabel, styles.northLabel]}>الشمال</Text>
                <Text style={[styles.compassLabel, styles.eastLabel]}>الشرق</Text>
                <Text style={[styles.compassLabel, styles.southLabel]}>الجنوب</Text>
                <Text style={[styles.compassLabel, styles.westLabel]}>الغرب</Text>

                <View style={styles.centerDot} />

                <View
                  style={[
                    styles.qiblaNeedleWrap,
                    { transform: [{ rotate: `${rotation}deg` }] },
                  ]}>
                  <View style={styles.qiblaNeedle} />
                  <Ionicons name="navigate" size={28} color={theme.colors.primary} style={styles.needleIcon} />
                </View>
              </View>
            </View>
            <Text style={styles.guidanceText}>{guidance}</Text>
          </SectionCard>

          <SectionCard>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>اتجاه الجهاز الآن</Text>
              <Text style={styles.metaValue}>{heading !== null ? `${toArabicNumber(Math.round(heading))}°` : '—'}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>اتجاه القبلة</Text>
              <Text style={styles.metaValue}>
                {qiblaBearing !== null ? `${toArabicNumber(Math.round(qiblaBearing))}°` : '—'}
              </Text>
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
  compassCard: {
    alignItems: 'center',
  },
  compassTitle: {
    fontFamily: theme.typography.display,
    fontSize: 28,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  compassWrap: {
    paddingVertical: theme.spacing.md,
  },
  compassRing: {
    width: 280,
    height: 280,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#E2D1B0',
    backgroundColor: '#FFF9EE',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  compassLabel: {
    position: 'absolute',
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  northLabel: {
    top: 18,
  },
  eastLabel: {
    right: 16,
  },
  southLabel: {
    bottom: 18,
  },
  westLabel: {
    left: 16,
  },
  centerDot: {
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: theme.colors.primarySoft,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  qiblaNeedleWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: 24,
    height: 220,
  },
  qiblaNeedle: {
    marginTop: 28,
    width: 3,
    height: 132,
    backgroundColor: '#D8C29A',
    borderRadius: 999,
  },
  needleIcon: {
    position: 'absolute',
    top: 8,
  },
  guidanceText: {
    fontFamily: theme.typography.medium,
    fontSize: 16,
    color: theme.colors.primary,
    textAlign: 'center',
    writingDirection: 'rtl',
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
    fontSize: 18,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
