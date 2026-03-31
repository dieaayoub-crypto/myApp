import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/providers/app-provider';
import { adhanOptions } from '@/data/adhans';

const reminderTimes = [
  { label: '٥:٣٠ ص', hour: 5, minute: 30 },
  { label: '٦:٠٠ ص', hour: 6, minute: 0 },
  { label: '٦:٣٠ ص', hour: 6, minute: 30 },
  { label: '٧:٠٠ ص', hour: 7, minute: 0 },
];

const eveningReminderTimes = [
  { label: '٤:٣٠ م', hour: 16, minute: 30 },
  { label: '٥:٠٠ م', hour: 17, minute: 0 },
  { label: '٥:٣٠ م', hour: 17, minute: 30 },
  { label: '٦:٠٠ م', hour: 18, minute: 0 },
];

const fontSizes = [
  { label: 'صغير', value: 0.92 },
  { label: 'متوسط', value: 1 },
  { label: 'كبير', value: 1.12 },
];

export default function SettingsScreen() {
  const {
    state,
    setFontScale,
    setMorningReminderEnabled,
    setMorningReminderTime,
    setEveningReminderEnabled,
    setEveningReminderTime,
    resetAllProgress,
    setSelectedAdhanId,
  } = useAppStore();
  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);
  const [previewingAdhanId, setPreviewingAdhanId] = useState<string | null>(null);

  const selectedAdhan = useMemo(
    () => adhanOptions.find((option) => option.id === state.selectedAdhanId) ?? adhanOptions[0],
    [state.selectedAdhanId],
  );

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
    }).catch(() => {
      // Continue gracefully in Expo Go if audio mode configuration is limited.
    });
  }, []);

  function handleResetAll() {
    Alert.alert('إعادة ضبط التطبيق', 'سيتم حذف التقدّم والحالات المحفوظة وإرجاع الإعدادات الافتراضية.', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف الكل', style: 'destructive', onPress: resetAllProgress },
    ]);
  }

  async function handleEnableReminder(enabled: boolean) {
    const success = await setMorningReminderEnabled(enabled);

    if (enabled && !success) {
      Alert.alert(
        'تعذّر تفعيل التنبيه',
        'يجب السماح بإشعارات التطبيق أولًا حتى يعمل تذكير أذكار الصباح.',
      );
    }
  }

  async function handleEnableEveningReminder(enabled: boolean) {
    const success = await setEveningReminderEnabled(enabled);

    if (enabled && !success) {
      Alert.alert(
        'تعذّر تفعيل التنبيه',
        'يجب السماح بإشعارات التطبيق أولًا حتى يعمل تذكير أذكار المساء.',
      );
    }
  }

  function formatReminderTime(hour: number, minuteValue: number) {
    const minute = String(minuteValue).padStart(2, '0');
    const suffix = hour < 12 ? 'ص' : 'م';
    const normalizedHour = hour % 12 === 0 ? 12 : hour % 12;

    return `${normalizedHour}:${minute} ${suffix}`;
  }

  function handleSelectAdhan(id: string) {
    setSelectedAdhanId(id);
  }

  function handlePreviewAdhan(id: string, url: string) {
    if (previewingAdhanId === id) {
      if (status.playing) {
        player.pause();
      } else {
        player.play();
      }
      return;
    }

    setPreviewingAdhanId(id);
    player.replace({ uri: url });
    player.play();
  }

  return (
    <Screen>
      <ScreenHeader
        title="الإعدادات"
        subtitle="خصص تجربتك كما تحب: الصوت، الخط، التذكيرات، وكل التفاصيل التي تجعل التطبيق أقرب لك."
      />

      <SectionCard>
        <Text style={styles.sectionTitle}>حجم الخط</Text>
        <View style={styles.optionsRow}>
          {fontSizes.map((option) => (
            <Pressable
              key={option.label}
              onPress={() => setFontScale(option.value)}
              style={[styles.optionButton, state.fontScale === option.value ? styles.optionButtonActive : null]}>
              <Text
                style={[
                  styles.optionButtonText,
                  state.fontScale === option.value ? styles.optionButtonTextActive : null,
                ]}>
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </SectionCard>

      <SectionCard>
        <Text style={styles.sectionTitle}>التنبيهات</Text>
        <Text style={styles.bodyText}>
          يمكنك تفعيل تذكير يومي لأذكار الصباح وأذكار المساء، مع تنبيه داخلي عند أول فتح للتطبيق في كل فترة.
        </Text>
      </SectionCard>

      <SectionCard>
        <Text style={styles.sectionTitle}>صوت الأذان</Text>
        <Text style={styles.bodyText}>
          اختر صوت الأذان المناسب لك، ويمكنك تشغيل معاينة مباشرة قبل اعتماده.
        </Text>
        <Text style={styles.selectedAdhanText}>الصوت الحالي: {selectedAdhan.label}</Text>
        <View style={styles.adhanList}>
          {adhanOptions.map((adhan) => {
            const isSelected = state.selectedAdhanId === adhan.id;
            const isPreviewing = previewingAdhanId === adhan.id && status.playing;

            return (
              <View key={adhan.id} style={styles.adhanCard}>
                <View style={styles.adhanCopy}>
                  <Text style={styles.adhanName}>{adhan.label}</Text>
                  <Text style={styles.adhanMeta}>{adhan.source}</Text>
                </View>
                <View style={styles.adhanActions}>
                  <Pressable
                    onPress={() => handlePreviewAdhan(adhan.id, adhan.url)}
                    style={[styles.smallButton, isPreviewing ? styles.smallButtonActive : null]}>
                    <Text
                      style={[
                        styles.smallButtonText,
                        isPreviewing ? styles.smallButtonTextActive : null,
                      ]}>
                      {isPreviewing ? 'إيقاف' : 'معاينة'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleSelectAdhan(adhan.id)}
                    style={[styles.smallButton, isSelected ? styles.smallButtonActive : null]}>
                    <Text
                      style={[
                        styles.smallButtonText,
                        isSelected ? styles.smallButtonTextActive : null,
                      ]}>
                      {isSelected ? 'محدد' : 'اختيار'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      </SectionCard>

      <SectionCard>
        <Text style={styles.sectionTitle}>أذكار الصباح</Text>
        <View style={styles.optionsRow}>
          <Pressable
            onPress={() => handleEnableReminder(true)}
            style={[
              styles.optionButton,
              state.morningReminderEnabled ? styles.optionButtonActive : null,
            ]}>
            <Text
              style={[
                styles.optionButtonText,
                state.morningReminderEnabled ? styles.optionButtonTextActive : null,
              ]}>
              مفعل
            </Text>
          </Pressable>
          <Pressable
            onPress={() => handleEnableReminder(false)}
            style={[
              styles.optionButton,
              !state.morningReminderEnabled ? styles.optionButtonActive : null,
            ]}>
            <Text
              style={[
                styles.optionButtonText,
                !state.morningReminderEnabled ? styles.optionButtonTextActive : null,
              ]}>
              معطل
            </Text>
          </Pressable>
        </View>

        {state.morningReminderEnabled ? (
          <>
            <Text style={styles.bodyText}>
              وقت التذكير الحالي: {formatReminderTime(state.morningReminderHour, state.morningReminderMinute)}
            </Text>
            <View style={styles.timesWrap}>
              {reminderTimes.map((time) => {
                const isActive =
                  state.morningReminderHour === time.hour &&
                  state.morningReminderMinute === time.minute;

                return (
                  <Pressable
                    key={time.label}
                    onPress={() => setMorningReminderTime(time.hour, time.minute)}
                    style={[styles.timeChip, isActive ? styles.timeChipActive : null]}>
                    <Text style={[styles.timeChipText, isActive ? styles.timeChipTextActive : null]}>
                      {time.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}
      </SectionCard>

      <SectionCard>
        <Text style={styles.sectionTitle}>أذكار المساء</Text>
        <View style={styles.optionsRow}>
          <Pressable
            onPress={() => handleEnableEveningReminder(true)}
            style={[
              styles.optionButton,
              state.eveningReminderEnabled ? styles.optionButtonActive : null,
            ]}>
            <Text
              style={[
                styles.optionButtonText,
                state.eveningReminderEnabled ? styles.optionButtonTextActive : null,
              ]}>
              مفعل
            </Text>
          </Pressable>
          <Pressable
            onPress={() => handleEnableEveningReminder(false)}
            style={[
              styles.optionButton,
              !state.eveningReminderEnabled ? styles.optionButtonActive : null,
            ]}>
            <Text
              style={[
                styles.optionButtonText,
                !state.eveningReminderEnabled ? styles.optionButtonTextActive : null,
              ]}>
              معطل
            </Text>
          </Pressable>
        </View>

        {state.eveningReminderEnabled ? (
          <>
            <Text style={styles.bodyText}>
              وقت التذكير الحالي: {formatReminderTime(state.eveningReminderHour, state.eveningReminderMinute)}
            </Text>
            <View style={styles.timesWrap}>
              {eveningReminderTimes.map((time) => {
                const isActive =
                  state.eveningReminderHour === time.hour &&
                  state.eveningReminderMinute === time.minute;

                return (
                  <Pressable
                    key={time.label}
                    onPress={() => setEveningReminderTime(time.hour, time.minute)}
                    style={[styles.timeChip, isActive ? styles.timeChipActive : null]}>
                    <Text style={[styles.timeChipText, isActive ? styles.timeChipTextActive : null]}>
                      {time.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}
      </SectionCard>

      <SectionCard>
      <Text style={styles.sectionTitle}>إعادة ضبط التقدّم</Text>
        <Pressable onPress={handleResetAll} style={styles.resetButton}>
          <Text style={styles.resetText}>حذف جميع الحالات المحفوظة</Text>
        </Pressable>
      </SectionCard>

      <SectionCard>
        <Text style={styles.sectionTitle}>عن التطبيق</Text>
        <Text style={styles.bodyText}>
          أذكاري تطبيق عربي بالكامل، مصمم أولًا لتجربة iOS هادئة وأنيقة، مع بيانات محلية وتخزين آمن للتقدّم على الجهاز.
        </Text>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: theme.typography.medium,
    fontSize: 18,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  bodyText: {
    fontFamily: theme.typography.body,
    fontSize: 16,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 28,
  },
  optionsRow: {
    flexDirection: 'row-reverse',
    gap: theme.spacing.sm,
  },
  selectedAdhanText: {
    fontFamily: theme.typography.medium,
    fontSize: 14,
    color: theme.colors.primary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  adhanList: {
    gap: theme.spacing.sm,
  },
  adhanCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  adhanCopy: {
    gap: 4,
  },
  adhanName: {
    fontFamily: theme.typography.medium,
    fontSize: 16,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  adhanMeta: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  adhanActions: {
    flexDirection: 'row-reverse',
    gap: theme.spacing.sm,
  },
  smallButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  smallButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  smallButtonText: {
    fontFamily: theme.typography.medium,
    fontSize: 14,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  smallButtonTextActive: {
    color: theme.colors.card,
  },
  optionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  optionButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  optionButtonText: {
    fontFamily: theme.typography.medium,
    fontSize: 15,
    color: theme.colors.text,
    textAlign: 'center',
  },
  optionButtonTextActive: {
    color: theme.colors.card,
  },
  timesWrap: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  timeChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  timeChipActive: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primary,
  },
  timeChipText: {
    fontFamily: theme.typography.medium,
    fontSize: 14,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  timeChipTextActive: {
    color: theme.colors.primary,
  },
  resetButton: {
    backgroundColor: '#FBE9E7',
    borderRadius: theme.radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: {
    fontFamily: theme.typography.medium,
    fontSize: 16,
    color: theme.colors.danger,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
