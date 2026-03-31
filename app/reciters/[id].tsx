import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { buildSurahAudioUrl, getAvailableSurahOptions, getReciter } from '@/services/reciters-api';
import { ReciterDetail, ReciterMoshaf } from '@/types/reciters';

function formatDuration(seconds?: number) {
  if (!seconds || !Number.isFinite(seconds)) {
    return '00:00';
  }

  const totalSeconds = Math.floor(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function ReciterDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const [reciter, setReciter] = useState<ReciterDetail | null>(null);
  const [activeMoshafId, setActiveMoshafId] = useState<number | null>(null);
  const [selectedSurahId, setSelectedSurahId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [currentAudioUrl, setCurrentAudioUrl] = useState<string | null>(null);

  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);

  const reciterId = useMemo(() => {
    const parsed = Number(params.id);
    return Number.isFinite(parsed) ? parsed : null;
  }, [params.id]);

  const activeMoshaf = useMemo(() => {
    return reciter?.moshafs.find((moshaf) => moshaf.id === activeMoshafId) ?? reciter?.moshafs[0] ?? null;
  }, [activeMoshafId, reciter]);

  const surahOptions = useMemo(() => {
    return activeMoshaf ? getAvailableSurahOptions(activeMoshaf.surahIds) : [];
  }, [activeMoshaf]);

  const selectedSurah = useMemo(() => {
    return surahOptions.find((surah) => surah.id === selectedSurahId) ?? surahOptions[0] ?? null;
  }, [selectedSurahId, surahOptions]);

  const currentPlaybackUrl = useMemo(() => {
    if (!activeMoshaf || !selectedSurah) {
      return null;
    }

    return buildSurahAudioUrl(activeMoshaf.server, selectedSurah.id);
  }, [activeMoshaf, selectedSurah]);

  const loadReciter = useCallback(
    async (forceRefresh = false) => {
      if (!reciterId) {
        setError('رقم القارئ غير صالح.');
        setLoading(false);
        return;
      }

      try {
        setError(null);
        if (forceRefresh) {
          setLoading(true);
        }

        const nextReciter = await getReciter(reciterId, forceRefresh);
        setReciter(nextReciter);
        const firstMoshaf = nextReciter.moshafs[0];
        setActiveMoshafId(firstMoshaf?.id ?? null);
        setSelectedSurahId(firstMoshaf?.surahIds[0] ?? null);
      } catch {
        setError('تعذر تحميل القارئ الآن. حاول مرة أخرى بعد قليل.');
      } finally {
        setLoading(false);
      }
    },
    [reciterId],
  );

  useEffect(() => {
    loadReciter();
  }, [loadReciter]);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
    }).catch(() => {
      // Ignore audio mode issues in Expo Go and continue gracefully.
    });
  }, []);

  useEffect(() => {
    if (!selectedSurahId && surahOptions[0]) {
      setSelectedSurahId(surahOptions[0].id);
    }
  }, [selectedSurahId, surahOptions]);

  async function handleTogglePlayback() {
    if (!currentPlaybackUrl) {
      return;
    }

    try {
      setPlaybackError(null);

      if (currentAudioUrl === currentPlaybackUrl) {
        if (status.playing) {
          player.pause();
        } else {
          player.play();
        }
        return;
      }

      setCurrentAudioUrl(currentPlaybackUrl);
      player.replace({ uri: currentPlaybackUrl });
      player.play();
    } catch {
      setPlaybackError('تعذر تشغيل التلاوة الآن. جرّب مرة أخرى أو اختر سورة مختلفة.');
    }
  }

  function handleSelectMoshaf(moshaf: ReciterMoshaf) {
    setActiveMoshafId(moshaf.id);
    setSelectedSurahId(moshaf.surahIds[0] ?? null);
    setCurrentAudioUrl(null);
    setPlaybackError(null);
    try {
      player.pause();
    } catch {
      // Ignore pause failures if the underlying native player was already released.
    }
  }

  function handleSelectSurah(surahId: number) {
    setSelectedSurahId(surahId);
    setCurrentAudioUrl(null);
    setPlaybackError(null);
    try {
      player.pause();
    } catch {
      // Ignore pause failures if the underlying native player was already released.
    }
  }

  return (
    <Screen>
      <ScreenHeader
        title={reciter?.name ?? 'القارئ'}
        subtitle="اختر الرواية والسورة، ثم ابدأ التشغيل الصوتي مباشرة داخل التطبيق."
        showBackButton
        fallbackHref="/reciters"
      />

      {loading ? (
        <SectionCard style={styles.centerCard}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={styles.helperText}>جار تحميل بيانات القارئ...</Text>
        </SectionCard>
      ) : error ? (
        <SectionCard style={styles.centerCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => loadReciter(true)} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
          </Pressable>
        </SectionCard>
      ) : !reciter || !activeMoshaf || !selectedSurah ? (
        <EmptyState
          icon="headset-outline"
          title="لا توجد تلاوات متاحة"
          description="لم نجد بيانات كافية لهذا القارئ في الوقت الحالي."
        />
      ) : (
        <>
          <SectionCard>
            <Text style={styles.sectionTitle}>الروايات المتاحة</Text>
            <View style={styles.chipsWrap}>
              {reciter.moshafs.map((moshaf) => (
                <Chip
                  key={moshaf.id}
                  label={moshaf.name}
                  isActive={activeMoshaf.id === moshaf.id}
                  onPress={() => handleSelectMoshaf(moshaf)}
                />
              ))}
            </View>
          </SectionCard>

          <SectionCard style={styles.playerCard}>
            <Text style={styles.playerEyebrow}>التشغيل الحالي</Text>
            <Text style={styles.playerTitle}>{selectedSurah.name}</Text>
            <Text style={styles.playerMeta}>{activeMoshaf.name}</Text>

            <View style={styles.playerStatusRow}>
              <Text style={styles.playerStatusText}>
                {status.playing ? 'يعمل الآن' : currentAudioUrl === currentPlaybackUrl ? 'متوقف مؤقتًا' : 'جاهز للتشغيل'}
              </Text>
              <Text style={styles.playerStatusText}>
                {formatDuration(status.currentTime)} / {formatDuration(status.duration)}
              </Text>
            </View>

            <Pressable onPress={handleTogglePlayback} style={styles.playButton}>
              <Ionicons
                name={status.playing && currentAudioUrl === currentPlaybackUrl ? 'pause' : 'play'}
                size={22}
                color={theme.colors.card}
              />
              <Text style={styles.playButtonText}>
                {status.playing && currentAudioUrl === currentPlaybackUrl ? 'إيقاف مؤقت' : 'تشغيل السورة'}
              </Text>
            </Pressable>

            {playbackError ? <Text style={styles.playbackError}>{playbackError}</Text> : null}
          </SectionCard>

          <SectionCard>
            <Text style={styles.sectionTitle}>السور المتاحة</Text>
            <View style={styles.surahList}>
              {surahOptions.map((surah) => (
                <Pressable
                  key={surah.id}
                  onPress={() => handleSelectSurah(surah.id)}
                  style={[
                    styles.surahRow,
                    selectedSurah.id === surah.id ? styles.surahRowActive : null,
                  ]}>
                  <Text
                    style={[
                      styles.surahRowText,
                      selectedSurah.id === surah.id ? styles.surahRowTextActive : null,
                    ]}>
                    {surah.name}
                  </Text>
                  <Ionicons
                    name={selectedSurah.id === surah.id ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={selectedSurah.id === surah.id ? theme.colors.primary : theme.colors.textMuted}
                  />
                </Pressable>
              ))}
            </View>
          </SectionCard>
        </>
      )}
    </Screen>
  );
}

interface ChipProps {
  label: string;
  onPress: () => void;
  isActive?: boolean;
}

function Chip({ label, onPress, isActive = false }: ChipProps) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, isActive ? styles.chipActive : null]}>
      <Text style={[styles.chipText, isActive ? styles.chipTextActive : null]}>{label}</Text>
    </Pressable>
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
  sectionTitle: {
    fontFamily: theme.typography.medium,
    fontSize: 18,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  chipsWrap: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  chipText: {
    fontFamily: theme.typography.medium,
    fontSize: 14,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  chipTextActive: {
    color: theme.colors.card,
  },
  playerCard: {
    backgroundColor: theme.colors.cardMuted,
  },
  playerEyebrow: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.primary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  playerTitle: {
    fontFamily: theme.typography.display,
    fontSize: 28,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  playerMeta: {
    fontFamily: theme.typography.body,
    fontSize: 14,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  playerStatusRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  playerStatusText: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  playButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingVertical: 16,
    paddingHorizontal: theme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row-reverse',
    gap: theme.spacing.sm,
  },
  playButtonText: {
    fontFamily: theme.typography.medium,
    fontSize: 16,
    color: theme.colors.card,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  playbackError: {
    fontFamily: theme.typography.body,
    fontSize: 14,
    color: theme.colors.danger,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 24,
  },
  surahList: {
    gap: theme.spacing.sm,
  },
  surahRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.searchBackground,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 14,
  },
  surahRowActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  surahRowText: {
    fontFamily: theme.typography.medium,
    fontSize: 15,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  surahRowTextActive: {
    color: theme.colors.primary,
  },
});
