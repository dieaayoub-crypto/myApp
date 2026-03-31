import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/providers/app-provider';
import { getQuranSurahById } from '@/services/quran-service';

function toArabicNumber(value: number) {
  return new Intl.NumberFormat('ar-SA').format(value);
}

const AUTO_SCROLL_SPEEDS = [
  { label: 'هادئ', value: 0.45 },
  { label: 'متوسط', value: 0.8 },
  { label: 'أسرع', value: 1.15 },
] as const;

export default function QuranReaderScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const { state } = useAppStore();
  const scrollRef = useRef<ScrollView | null>(null);
  const autoScrollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentOffsetRef = useRef(0);
  const contentHeightRef = useRef(0);
  const viewportHeightRef = useRef(0);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState<(typeof AUTO_SCROLL_SPEEDS)[number]['value']>(
    AUTO_SCROLL_SPEEDS[1].value,
  );

  const surahId = useMemo(() => {
    const parsed = Number(params.id);
    return Number.isFinite(parsed) ? parsed : null;
  }, [params.id]);

  const surah = useMemo(() => {
    if (!surahId) {
      return null;
    }

    return getQuranSurahById(surahId);
  }, [surahId]);

  useEffect(() => {
    currentOffsetRef.current = 0;
    setIsAutoScrolling(false);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [surahId]);

  useEffect(() => {
    return () => {
      if (autoScrollTimerRef.current) {
        clearInterval(autoScrollTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }

    if (!isAutoScrolling) {
      return;
    }

    autoScrollTimerRef.current = setInterval(() => {
      const maxOffset = Math.max(0, contentHeightRef.current - viewportHeightRef.current);
      const nextOffset = Math.min(maxOffset, currentOffsetRef.current + autoScrollSpeed);

      scrollRef.current?.scrollTo({
        y: nextOffset,
        animated: false,
      });

      currentOffsetRef.current = nextOffset;

      if (nextOffset >= maxOffset) {
        setIsAutoScrolling(false);
      }
    }, 16);

    return () => {
      if (autoScrollTimerRef.current) {
        clearInterval(autoScrollTimerRef.current);
        autoScrollTimerRef.current = null;
      }
    };
  }, [autoScrollSpeed, isAutoScrolling]);

  const toggleAutoScroll = () => {
    if (!isAutoScrolling) {
      const maxOffset = Math.max(0, contentHeightRef.current - viewportHeightRef.current);
      if (currentOffsetRef.current >= maxOffset && maxOffset > 0) {
        currentOffsetRef.current = 0;
        scrollRef.current?.scrollTo({ y: 0, animated: false });
      }
    }

    setIsAutoScrolling((current) => !current);
  };

  return (
    <Screen scroll={false} contentStyle={styles.screenContent}>
      <ScreenHeader
        title={surah ? `سورة ${surah.name}` : 'السورة'}
        subtitle={surah ? `${surah.revelationType} • ${toArabicNumber(surah.ayahCount)} آية` : undefined}
        showBackButton
        fallbackHref="/quran"
      />

      {!surah ? (
        <EmptyState
          icon="document-text-outline"
          title="تعذر عرض السورة"
          description="لم نتمكن من العثور على نص السورة المطلوبة."
        />
      ) : (
        <>
          <SectionCard style={styles.controlCard}>
            <View style={styles.controlHeader}>
              <View style={styles.controlCopy}>
                <Text style={styles.controlTitle}>التمرير التلقائي</Text>
                <Text style={styles.controlHint}>
                  شغّل القراءة المتحركة واختر السرعة المناسبة لك.
                </Text>
              </View>
              <Pressable
                onPress={toggleAutoScroll}
                style={[styles.playButton, isAutoScrolling && styles.playButtonActive]}>
                <Text style={[styles.playButtonText, isAutoScrolling && styles.playButtonTextActive]}>
                  {isAutoScrolling ? 'إيقاف' : 'تشغيل'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.speedRow}>
              {AUTO_SCROLL_SPEEDS.map((speed) => {
                const isSelected = speed.value === autoScrollSpeed;

                return (
                  <Pressable
                    key={speed.label}
                    onPress={() => setAutoScrollSpeed(speed.value)}
                    style={[styles.speedChip, isSelected && styles.speedChipActive]}>
                    <Text style={[styles.speedChipText, isSelected && styles.speedChipTextActive]}>
                      {speed.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </SectionCard>

          <ScrollView
            ref={scrollRef}
            style={styles.readerScroll}
            contentContainerStyle={styles.readerScrollContent}
            contentInsetAdjustmentBehavior="automatic"
            keyboardShouldPersistTaps="handled"
            onLayout={(event) => {
              viewportHeightRef.current = event.nativeEvent.layout.height;
            }}
            onContentSizeChange={(_, height) => {
              contentHeightRef.current = height;
            }}
            onScroll={(event) => {
              currentOffsetRef.current = event.nativeEvent.contentOffset.y;
            }}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}>
            <SectionCard style={styles.readerCard}>
              <View style={styles.pageFrame}>
                <View style={styles.pageInner}>
                  <View style={styles.readerHead}>
                    <Text style={styles.chapterTitle}>{surah.name}</Text>
                    <Text style={styles.chapterMeta}>{surah.transliteration}</Text>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaPill}>{surah.revelationType}</Text>
                      <Text style={styles.metaPill}>{toArabicNumber(surah.ayahCount)} آية</Text>
                    </View>
                  </View>

                  <View style={styles.ornamentRow}>
                    <Text style={styles.ornament}>۞</Text>
                    <View style={styles.ornamentLine} />
                    <Text style={styles.ornament}>۞</Text>
                  </View>

                  {surah.displayMode === 'separate-basmala' && surah.basmalaText ? (
                    <View style={styles.basmalaWrap}>
                      <Text
                        style={[
                          styles.basmala,
                          {
                            fontSize: 27 * state.fontScale,
                            lineHeight: 60 * state.fontScale,
                          },
                        ]}>
                        {surah.basmalaText}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.textPanel}>
                    <Text
                      style={[
                        styles.connectedText,
                        {
                          fontSize: 25 * state.fontScale,
                          lineHeight: 64 * state.fontScale,
                        },
                      ]}>
                      {surah.ayahs.map((ayah, index) => (
                        <Text key={`${surah.id}-${ayah.number}`}>
                          {ayah.text}
                          <Text style={styles.ayahMarker}> {toArabicNumber(ayah.number)} </Text>
                          {index === surah.ayahs.length - 1 ? '' : ' '}
                        </Text>
                      ))}
                    </Text>
                  </View>
                </View>
              </View>
            </SectionCard>
          </ScrollView>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    flex: 1,
    paddingHorizontal: 10,
    paddingBottom: theme.spacing.xxl,
  },
  controlCard: {
    gap: theme.spacing.md,
  },
  controlHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  controlCopy: {
    flex: 1,
    gap: 4,
  },
  controlTitle: {
    fontFamily: theme.typography.medium,
    fontSize: 17,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  controlHint: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 22,
  },
  playButton: {
    backgroundColor: '#F4E7CC',
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: '#E3CEA0',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  playButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  playButtonText: {
    fontFamily: theme.typography.medium,
    fontSize: 14,
    color: theme.colors.primary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  playButtonTextActive: {
    color: '#FFFDF8',
  },
  speedRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  speedChip: {
    backgroundColor: '#FBF4E5',
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: '#E8D7B6',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  speedChipActive: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.primary,
  },
  speedChipText: {
    fontFamily: theme.typography.body,
    fontSize: 14,
    color: theme.colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  speedChipTextActive: {
    fontFamily: theme.typography.medium,
    color: theme.colors.primary,
  },
  readerScroll: {
    flex: 1,
  },
  readerScrollContent: {
    paddingBottom: theme.spacing.xxl + 48,
  },
  readerCard: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
    gap: 0,
    shadowOpacity: 0,
    elevation: 0,
  },
  pageFrame: {
    backgroundColor: '#FBF6EB',
    borderRadius: 34,
    borderWidth: 1,
    borderColor: '#E7D6B2',
    padding: 12,
    ...theme.shadow,
  },
  pageInner: {
    backgroundColor: '#FFFDF7',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#F0E3C8',
    paddingHorizontal: 18,
    paddingVertical: 22,
    gap: theme.spacing.lg,
  },
  readerHead: {
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  chapterTitle: {
    fontFamily: theme.typography.display,
    fontSize: 34,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  chapterMeta: {
    fontFamily: theme.typography.body,
    fontSize: 15,
    color: theme.colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  metaRow: {
    flexDirection: 'row-reverse',
    gap: theme.spacing.sm,
  },
  metaPill: {
    fontFamily: theme.typography.medium,
    fontSize: 13,
    color: theme.colors.secondary,
    backgroundColor: '#F6ECD9',
    borderWidth: 1,
    borderColor: '#E9D9BB',
    borderRadius: theme.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  ornamentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
  },
  ornament: {
    fontFamily: theme.typography.quranAlt,
    fontSize: 18,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  ornamentLine: {
    flex: 1,
    maxWidth: 120,
    height: 1,
    backgroundColor: '#EAD8B4',
  },
  basmalaWrap: {
    backgroundColor: '#FCF7EC',
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: '#EBDABD',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  basmala: {
    fontFamily: theme.typography.quranAlt,
    color: theme.colors.primary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  textPanel: {
    backgroundColor: '#FFFCF5',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#EEDFC2',
    paddingHorizontal: 18,
    paddingVertical: 22,
  },
  connectedText: {
    fontFamily: theme.typography.quranAlt,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
    letterSpacing: 0,
  },
  ayahMarker: {
    fontFamily: theme.typography.quran,
    fontSize: 22,
    color: '#A8833D',
  },
});
