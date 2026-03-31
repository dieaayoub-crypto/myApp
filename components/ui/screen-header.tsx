import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { DecorativeSky } from '@/components/ui/decorative-sky';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  fallbackHref?: Href;
}

export function ScreenHeader({
  title,
  subtitle,
  showBackButton = false,
  fallbackHref = '/(tabs)',
}: ScreenHeaderProps) {
  const router = useRouter();

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace(fallbackHref);
  }

  return (
    <View style={styles.container}>
      <DecorativeSky style={styles.sky} soft />
      <View style={styles.badge}>
        <Text style={styles.badgeText}>الأذكار</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {showBackButton ? (
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Ionicons name="chevron-forward" size={20} color={theme.colors.text} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: theme.spacing.sm,
    paddingTop: 34,
    minHeight: 120,
  },
  sky: {
    top: -2,
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 0,
    backgroundColor: 'rgba(20, 98, 87, 0.08)',
    borderColor: 'rgba(20, 98, 87, 0.16)',
    borderWidth: 1,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  badgeText: {
    fontFamily: theme.typography.medium,
    fontSize: 12,
    color: theme.colors.secondary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  textContainer: {
    flex: 1,
    gap: theme.spacing.sm,
    paddingTop: 28,
  },
  title: {
    fontFamily: theme.typography.display,
    fontSize: 34,
    color: theme.colors.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  subtitle: {
    fontFamily: theme.typography.body,
    fontSize: 15,
    color: theme.colors.textMuted,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 28,
    maxWidth: '92%',
  },
  backButton: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginTop: 28,
    ...theme.shadow,
  },
});
