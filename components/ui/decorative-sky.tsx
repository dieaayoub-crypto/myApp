import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { theme } from '@/constants/theme';

interface DecorativeSkyProps {
  style?: StyleProp<ViewStyle>;
  soft?: boolean;
}

export function DecorativeSky({ style, soft = false }: DecorativeSkyProps) {
  const tint = soft ? 'rgba(196, 139, 49, 0.42)' : theme.colors.secondary;

  return (
    <View pointerEvents="none" style={[styles.container, style]}>
      <View style={[styles.string, { right: 30, height: 34, borderColor: tint }]} />
      <View style={[styles.string, { right: 82, height: 52, borderColor: tint }]} />
      <View style={[styles.string, { right: 136, height: 28, borderColor: tint }]} />
      <View style={[styles.string, { left: 28, height: 40, borderColor: tint }]} />
      <View style={[styles.string, { left: 78, height: 56, borderColor: tint }]} />
      <Ionicons name="sparkles" size={14} color={tint} style={[styles.icon, { right: 18, top: 32 }]} />
      <Ionicons name="star-outline" size={15} color={tint} style={[styles.icon, { right: 74, top: 50 }]} />
      <Ionicons name="moon" size={18} color={tint} style={[styles.icon, { right: 128, top: 22 }]} />
      <Ionicons name="sparkles" size={13} color={tint} style={[styles.icon, { left: 22, top: 37 }]} />
      <Ionicons name="moon" size={18} color={tint} style={[styles.icon, { left: 74, top: 52 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  string: {
    position: 'absolute',
    top: 0,
    width: 1,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  icon: {
    position: 'absolute',
  },
});
