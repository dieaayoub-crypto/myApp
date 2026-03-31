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
        <View style={styles.topRow}>
          <View style={styles.metaRow}>
            <View style={[styles.countBadge, { backgroundColor: `${category.accent}16` }]}>
              <Text style={[styles.countBadgeText, { color: category.accent }]}>
                {category.declaredCount} ذكر
              </Text>
            </View>
            <View style={styles.progressPill}>
              <Text style={styles.progressPillText}>{Math.round(progress * 100)}%</Text>
            </View>
          </View>
          <View style={styles.iconWrap}>
            <View style={[styles.iconInner, { backgroundColor: `${category.accent}1F` }]}>
              <Ionicons name={category.icon as never} size={22} color={category.accent} />
            </View>
          </View>
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>{category.title}</Text>
          <Text style={styles.description}>{category.description}</Text>
        </View>
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>{progressText}</Text>
          <Ionicons name="arrow-back" size={15} color={theme.colors.textMuted} />
        </View>
        <ProgressBar value={progress} />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 26,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow,
  },
  topRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  metaRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  countBadge: {
    borderRadius: theme.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  countBadgeText: {
    fontFamily: theme.typography.medium,
    fontSize: 12,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  progressPill: {
    backgroundColor: theme.colors.searchBackground,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  progressPillText: {
    fontFamily: theme.typography.medium,
    fontSize: 12,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: theme.colors.searchBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInner: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  title: {
    fontFamily: theme.typography.display,
    fontSize: 23,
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
  footerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  footerText: {
    fontFamily: theme.typography.body,
    fontSize: 13,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
