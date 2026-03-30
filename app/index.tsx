import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/screen';
import { theme } from '@/constants/theme';
import { useAppStore } from '@/providers/app-provider';

export default function SplashRoute() {
  const router = useRouter();
  const { isHydrating } = useAppStore();

  useEffect(() => {
    if (isHydrating) {
      return;
    }

    const timeout = setTimeout(() => {
      router.replace('/(tabs)');
    }, 1400);

    return () => clearTimeout(timeout);
  }, [isHydrating, router]);

  return (
    <Screen scroll={false} contentStyle={styles.content}>
      <View style={styles.orb} />
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Ionicons name="moon" size={28} color={theme.colors.card} />
        </View>
        <Text style={styles.title}>أذكاري</Text>
        <Text style={styles.subtitle}>رفيق يومي هادئ لأذكار الصباح والمساء والنوم وما بعد الصلاة</Text>
      </View>
      <Text style={styles.footer}>تجربة عربية بالكامل بتصميم مريح وهادئ</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 80,
  },
  orb: {
    position: 'absolute',
    top: 120,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: theme.colors.primarySoft,
    opacity: 0.65,
  },
  card: {
    width: '100%',
    backgroundColor: theme.colors.card,
    borderRadius: 36,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.xxl,
    alignItems: 'center',
    gap: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow,
  },
  iconWrap: {
    width: 68,
    height: 68,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: theme.typography.display,
    fontSize: 40,
    color: theme.colors.text,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  subtitle: {
    fontFamily: theme.typography.body,
    fontSize: 18,
    color: theme.colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
    lineHeight: 32,
  },
  footer: {
    position: 'absolute',
    bottom: 42,
    fontFamily: theme.typography.body,
    color: theme.colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
