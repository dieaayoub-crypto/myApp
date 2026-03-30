import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionCard } from '@/components/ui/section-card';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/providers/app-provider';

const fontSizes = [
  { label: 'صغير', value: 0.92 },
  { label: 'متوسط', value: 1 },
  { label: 'كبير', value: 1.12 },
];

export default function SettingsScreen() {
  const { state, setFontScale, resetAllProgress } = useAppStore();

  function handleResetAll() {
    Alert.alert('إعادة ضبط التطبيق', 'سيتم حذف التقدّم والمفضلة وإرجاع الإعدادات الافتراضية.', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف الكل', style: 'destructive', onPress: resetAllProgress },
    ]);
  }

  return (
    <Screen>
      <ScreenHeader
        title="الإعدادات"
        subtitle="تحكم في حجم الخط، واطلع على معلومات التطبيق، وأعد ضبط تقدّمك عند الحاجة."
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
          قسم تجهيزي حاليًا. يمكن لاحقًا إضافة تذكيرات يومية للصباح والمساء والنوم بدون تغيير هيكل التطبيق.
        </Text>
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
