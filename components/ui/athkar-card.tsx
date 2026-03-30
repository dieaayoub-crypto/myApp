import * as Clipboard from 'expo-clipboard';
import React from 'react';
import { Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { AthkarItem } from '@/types/athkar';
import { buildAthkarShareText } from '@/utils/athkar';

import { SectionCard } from './section-card';

interface AthkarCardProps {
  item: AthkarItem;
  isCompleted: boolean;
  isFavorite: boolean;
  fontScale: number;
  onToggleComplete: () => void;
  onToggleFavorite: () => void;
}

export function AthkarCard({
  item,
  isCompleted,
  isFavorite,
  fontScale,
  onToggleComplete,
  onToggleFavorite,
}: AthkarCardProps) {
  const bodySize = theme.textSizes.body * fontScale;

  const shareText = buildAthkarShareText(item);

  async function handleCopy() {
    try {
      await Clipboard.setStringAsync(shareText);
      Alert.alert('تم النسخ', 'تم نسخ الذكر إلى الحافظة.');
    } catch {
      Alert.alert('تعذر النسخ', 'حدث خطأ أثناء محاولة نسخ الذكر.');
    }
  }

  async function handleShare() {
    try {
      await Share.share({
        message: shareText,
      });
    } catch {
      Alert.alert('تعذرت المشاركة', 'حدث خطأ أثناء محاولة مشاركة الذكر.');
    }
  }

  return (
    <SectionCard style={styles.card}>
      <View style={styles.header}>
        <View style={styles.metaColumn}>
          {item.repeat ? <Text style={styles.badge}>التكرار: {item.repeat}</Text> : null}
          {item.note ? <Text style={styles.reference}>{item.note}</Text> : null}
        </View>
        <Text style={styles.title}>{item.title}</Text>
      </View>

      <Text
        style={[
          styles.body,
          {
            fontSize: bodySize,
            lineHeight: bodySize * 2,
          },
        ]}>
        {item.text}
      </Text>

      <View style={styles.actions}>
        <ActionButton
          label={isCompleted ? 'مكتمل' : 'إتمام'}
          isActive={isCompleted}
          onPress={onToggleComplete}
        />
        <ActionButton
          label={isFavorite ? 'مفضل' : 'مفضلة'}
          isActive={isFavorite}
          onPress={onToggleFavorite}
        />
        <ActionButton label="نسخ" onPress={handleCopy} />
        <ActionButton label="مشاركة" onPress={handleShare} />
      </View>
    </SectionCard>
  );
}

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  isActive?: boolean;
}

function ActionButton({ label, onPress, isActive = false }: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.actionButton, isActive ? styles.actionButtonActive : null]}>
      <Text style={[styles.actionText, isActive ? styles.actionTextActive : null]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: theme.spacing.lg,
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
  },
  metaColumn: {
    alignItems: 'flex-start',
    gap: theme.spacing.xs,
  },
  title: {
    flex: 1,
    fontFamily: theme.typography.medium,
    fontSize: 20,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  badge: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
  },
  reference: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 22,
  },
  body: {
    fontFamily: theme.typography.body,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  actions: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  actionButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  actionButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  actionText: {
    fontFamily: theme.typography.medium,
    fontSize: 14,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  actionTextActive: {
    color: theme.colors.card,
  },
});
