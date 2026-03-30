import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { I18nManager } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { navigationTheme } from '@/constants/theme';
import { AppProvider } from '@/providers/app-provider';

export default function RootLayout() {
  useEffect(() => {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider value={navigationTheme}>
        <AppProvider>
          <Stack screenOptions={{ headerShown: false, animation: 'ios_from_right' }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="athkar/[slug]" />
          </Stack>
          <StatusBar style="dark" />
        </AppProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
