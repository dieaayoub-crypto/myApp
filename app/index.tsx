import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DecorativeSky } from '@/components/ui/decorative-sky';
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
      <DecorativeSky style={styles.sky} />
      <View style={styles.glow} />
      <View style={styles.card}>
        <Text style={styles.opening}>الله أكبر</Text>
        <View style={styles.iconWrap}>
          <Ionicons name="moon" size={24} color={theme.colors.secondary} />
        </View>
        <Text style={styles.title}>أذكاري</Text>
        <Text style={styles.subtitle}>
          رفيق يومي هادئ للأذكار والأدعية: الصباح والمساء والنوم والاستيقاظ وما بعد الصلاة والتسابيح
        </Text>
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
    paddingBottom: 92,
  },
  sky: {
    top: 0,
  },
  glow: {
    position: 'absolute',
    top: 150,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: theme.colors.primarySoft,
    opacity: 0.55,
  },
  card: {
    width: '100%',
    backgroundColor: 'rgba(255,253,248,0.9)',
    borderRadius: 40,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.xxl,
    alignItems: 'center',
    gap: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 28,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  opening: {
    fontFamily: theme.typography.body,
    fontSize: 18,
    color: theme.colors.secondary,
    textAlign: 'center',
    writingDirection: 'rtl',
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
