import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { AthkarItem } from '@/types/athkar';

import { SectionCard } from './section-card';

interface AthkarCardProps {
  item: AthkarItem;
  isCompleted: boolean;
  fontScale: number;
  repetitionProgress: number;
  onToggleComplete: () => void;
  onIncrementRepetition: () => void;
  onResetRepetition: () => void;
}

export function AthkarCard({
  item,
  isCompleted,
  fontScale,
  repetitionProgress,
  onToggleComplete,
  onIncrementRepetition,
  onResetRepetition,
}: AthkarCardProps) {
  const bodySize = theme.textSizes.body * fontScale;
  const hasRepeatTarget = Boolean(item.repeat && item.repeat > 1);
  const repeatTarget = item.repeat ?? 1;
  const repeatProgress = Math.min(repetitionProgress, repeatTarget);

  return (
    <SectionCard style={styles.card}>
      {item.repeat ? (
        <View style={styles.header}>
          <Text style={styles.badge}>
            {hasRepeatTarget ? `التكرار: ${repeatProgress}/${repeatTarget}` : `التكرار: ${item.repeat}`}
          </Text>
        </View>
      ) : null}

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

      {item.note ? (
        <View style={styles.noteBlock}>
          <Text style={styles.noteLabel}>الفضل</Text>
          <Text style={styles.reference}>{item.note}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        {hasRepeatTarget ? (
          <ActionButton
            label={isCompleted ? 'مكتمل' : `إتمام التكرار ${repeatProgress}/${repeatTarget}`}
            isActive={isCompleted}
            onPress={isCompleted ? () => undefined : onIncrementRepetition}
          />
        ) : (
          <ActionButton
            label={isCompleted ? 'مكتمل' : 'إتمام'}
            isActive={isCompleted}
            onPress={onToggleComplete}
          />
        )}
        {hasRepeatTarget && repeatProgress > 0 ? (
          <ActionButton label="إعادة العد" onPress={onResetRepetition} />
        ) : null}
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
    backgroundColor: 'rgba(255,252,246,0.9)',
  },
  header: {
    alignItems: 'flex-end',
  },
  badge: {
    fontFamily: theme.typography.medium,
    fontSize: 13,
    color: theme.colors.primary,
    backgroundColor: theme.colors.highlight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  reference: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 22,
  },
  noteBlock: {
    gap: theme.spacing.xs,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  noteLabel: {
    fontFamily: theme.typography.medium,
    fontSize: 13,
    color: theme.colors.secondary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  body: {
    fontFamily: theme.typography.body,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
    letterSpacing: 0.1,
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
    backgroundColor: 'rgba(255,255,255,0.68)',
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
