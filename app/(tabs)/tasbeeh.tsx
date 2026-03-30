import React from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { tasbeehPhrases } from '@/data';
import { useAppStore } from '@/providers/app-provider';
import { getTasbeehPhrase } from '@/utils/athkar';

export default function TasbeehScreen() {
  const {
    state,
    incrementTasbeeh,
    resetTasbeeh,
    selectTasbeehPhrase,
    setCustomTasbeehText,
  } = useAppStore();

  const activePhrase = getTasbeehPhrase(state.selectedTasbeehId, state.customTasbeehText);

  function handleReset() {
    Alert.alert('إعادة التصفير', 'هل تريد إعادة العداد الحالي إلى الصفر؟', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'إعادة', style: 'destructive', onPress: resetTasbeeh },
    ]);
  }

  return (
    <Screen>
      <ScreenHeader
        title="السبحة"
        subtitle="عدّاد بسيط وهادئ مع عبارات شائعة وإمكانية كتابة ذكر مخصص."
      />

      <SectionCard>
        <Text style={styles.sectionTitle}>اختر الذكر</Text>
        <View style={styles.chipsWrap}>
          {tasbeehPhrases.map((phrase) => (
            <Chip
              key={phrase.id}
              label={phrase.text}
              isActive={state.selectedTasbeehId === phrase.id}
              onPress={() => selectTasbeehPhrase(phrase.id)}
            />
          ))}
          <Chip
            label="ذكر مخصص"
            isActive={state.selectedTasbeehId === 'custom'}
            onPress={() => selectTasbeehPhrase('custom')}
          />
        </View>
        {state.selectedTasbeehId === 'custom' ? (
          <TextInput
            value={state.customTasbeehText}
            onChangeText={setCustomTasbeehText}
            placeholder="اكتب الذكر الذي تريد عده"
            placeholderTextColor={theme.colors.textMuted}
            style={styles.input}
          />
        ) : null}
      </SectionCard>

      <SectionCard style={styles.counterCard}>
        <Text style={styles.counterLabel}>الذكر الحالي</Text>
        <Text style={styles.currentPhrase}>{activePhrase.text}</Text>
        <Text style={styles.counterNumber}>{state.tasbeehCount}</Text>
        <View style={styles.counterActions}>
          <Pressable onPress={handleReset} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>إعادة التصفير</Text>
          </Pressable>
          <Pressable onPress={incrementTasbeeh} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>تسبيح</Text>
          </Pressable>
        </View>
      </SectionCard>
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
  input: {
    backgroundColor: theme.colors.searchBackground,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 15,
    fontFamily: theme.typography.body,
    fontSize: 16,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  counterCard: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl,
  },
  counterLabel: {
    fontFamily: theme.typography.body,
    fontSize: 14,
    color: theme.colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  currentPhrase: {
    fontFamily: theme.typography.display,
    fontSize: 28,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
    lineHeight: 46,
  },
  counterNumber: {
    fontFamily: theme.typography.display,
    fontSize: 68,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  counterActions: {
    width: '100%',
    flexDirection: 'row-reverse',
    gap: theme.spacing.sm,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontFamily: theme.typography.medium,
    fontSize: 17,
    color: theme.colors.card,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  secondaryButtonText: {
    fontFamily: theme.typography.medium,
    fontSize: 17,
    color: theme.colors.text,
  },
});
