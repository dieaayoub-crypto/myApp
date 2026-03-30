import { Ionicons } from '@expo/vector-icons';
import { Href, Link } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { AthkarCategory } from '@/types/athkar';

import { ProgressBar } from './progress-bar';

interface CategoryCardProps {
  category: AthkarCategory;
  href: Href;
  progress: number;
  progressText: string;
}

export function CategoryCard({ category, href, progress, progressText }: CategoryCardProps) {
  return (
    <Link href={href} asChild>
      <Pressable style={styles.card}>
        <View style={styles.header}>
          <View style={[styles.iconWrap, { backgroundColor: category.accent }]}>
            <Ionicons name={category.icon as never} size={22} color={theme.colors.card} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>{category.title}</Text>
            <Text style={styles.description}>{category.description}</Text>
            <Text style={styles.countLabel}>{category.declaredCount} ذكر في المصدر</Text>
          </View>
        </View>
        <ProgressBar value={progress} label={progressText} />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow,
  },
  header: {
    flexDirection: 'row-reverse',
    gap: theme.spacing.md,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  title: {
    fontFamily: theme.typography.medium,
    fontSize: 20,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  description: {
    fontFamily: theme.typography.body,
    fontSize: 14,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 24,
  },
  countLabel: {
    fontFamily: theme.typography.body,
    fontSize: 12,
    color: theme.colors.primary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
