import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { theme } from '@/constants/theme';

export default function TabsLayout() {
  function renderTabIcon(name: keyof typeof Ionicons.glyphMap, color: string, size: number, focused: boolean) {
    return (
      <View style={[styles.iconShell, focused ? styles.iconShellActive : null]}>
        <Ionicons name={name} size={size - 1} color={focused ? theme.colors.secondary : color} />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBar,
          borderTopWidth: 1,
          borderTopColor: 'rgba(196, 139, 49, 0.08)',
          height: Platform.select({ ios: 88, default: 72 }),
          paddingTop: 12,
          paddingBottom: Platform.select({ ios: 18, default: 10 }),
          marginHorizontal: 16,
          marginBottom: Platform.select({ ios: 12, default: 8 }),
          borderRadius: 32,
          position: 'absolute',
          ...theme.shadow,
        },
        tabBarLabelStyle: {
          fontFamily: theme.typography.medium,
          fontSize: 12,
        },
        tabBarItemStyle: {
          paddingTop: 2,
        },
        sceneStyle: {
          backgroundColor: theme.colors.background,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ color, size, focused }) => renderTabIcon('home-outline', color, size, focused),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'البحث',
          tabBarIcon: ({ color, size, focused }) => renderTabIcon('search-outline', color, size, focused),
        }}
      />
      <Tabs.Screen
        name="tasbeeh"
        options={{
          title: 'السبحة',
          tabBarIcon: ({ color, size, focused }) => renderTabIcon('sparkles-outline', color, size, focused),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'الإعدادات',
          tabBarIcon: ({ color, size, focused }) => renderTabIcon('settings-outline', color, size, focused),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconShell: {
    minWidth: 38,
    height: 38,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconShellActive: {
    backgroundColor: 'rgba(20, 98, 87, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(20, 98, 87, 0.08)',
  },
});
