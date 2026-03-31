import * as Notifications from 'expo-notifications';
import { useFonts } from 'expo-font';
import { ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Alert, AppState, I18nManager } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { navigationTheme } from '@/constants/theme';
import { AppProvider, useAppStore } from '@/providers/app-provider';
import { getPromptDateKey, shouldShowPeriodPrompt } from '@/services/morning-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Cairo-Regular': require('../assets/fonts/Cairo-Regular.ttf'),
    'Cairo-Bold': require('../assets/fonts/Cairo-Bold.ttf'),
    'AmiriQuran-Regular': require('../assets/fonts/AmiriQuran-Regular.ttf'),
    'KFGQPC-Uthmanic-HAFS-Regular': require('../assets/fonts/KFGQPC-Uthmanic-HAFS-Regular.otf'),
    'me_quran': require('../assets/fonts/me_quran.ttf'),
  });

  useEffect(() => {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider value={navigationTheme}>
        <AppProvider>
          <MorningReminderGate />
          <Stack screenOptions={{ headerShown: false, animation: 'ios_from_right' }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="athkar/[slug]" />
            <Stack.Screen name="hadith/index" />
            <Stack.Screen name="hadith/[slug]" />
            <Stack.Screen name="hadith/item/[id]" />
            <Stack.Screen name="prayer-times/index" />
            <Stack.Screen name="qibla/index" />
            <Stack.Screen name="quran/index" />
            <Stack.Screen name="quran/[id]" />
            <Stack.Screen name="reciters/index" />
            <Stack.Screen name="reciters/[id]" />
          </Stack>
          <StatusBar style="dark" />
        </AppProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function MorningReminderGate() {
  const router = useRouter();
  const { state, isHydrating, markMorningPromptShown, markEveningPromptShown } = useAppStore();

  useEffect(() => {
    if (isHydrating) {
      return;
    }

    function checkPrompt() {
      if (shouldShowPeriodPrompt('morning', state.morningReminderEnabled, state.lastMorningPromptDate)) {
        const todayKey = getPromptDateKey();
        markMorningPromptShown(todayKey);

        Alert.alert('أذكار الصباح', 'ابدأ يومك بقراءة أذكار الصباح.', [
          { text: 'لاحقًا', style: 'cancel' },
          {
            text: 'فتح الآن',
            onPress: () => router.push({ pathname: '/athkar/[slug]', params: { slug: 'azkar-sabah' } }),
          },
        ]);
        return;
      }

      if (shouldShowPeriodPrompt('evening', state.eveningReminderEnabled, state.lastEveningPromptDate)) {
        const todayKey = getPromptDateKey();
        markEveningPromptShown(todayKey);

        Alert.alert('أذكار المساء', 'هذا وقت أذكار المساء، اختم يومك بذكر الله.', [
          { text: 'لاحقًا', style: 'cancel' },
          {
            text: 'فتح الآن',
            onPress: () => router.push({ pathname: '/athkar/[slug]', params: { slug: 'azkar-masa' } }),
          },
        ]);
      }
    }

    checkPrompt();

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        checkPrompt();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [
    isHydrating,
    markEveningPromptShown,
    markMorningPromptShown,
    router,
    state.eveningReminderEnabled,
    state.lastEveningPromptDate,
    state.lastMorningPromptDate,
    state.morningReminderEnabled,
  ]);

  return null;
}
