import React from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/constants/theme';

export function AmbientBackdrop() {
  return (
    <View pointerEvents="none" style={styles.container}>
      <View style={styles.topGlow} />
      <View style={styles.rightGlow} />
      <View style={styles.bottomGlow} />
      <View style={styles.meshOne} />
      <View style={styles.meshTwo} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  topGlow: {
    position: 'absolute',
    top: -80,
    right: -40,
    width: 240,
    height: 240,
    borderRadius: 999,
    backgroundColor: 'rgba(196, 139, 49, 0.12)',
  },
  rightGlow: {
    position: 'absolute',
    top: 220,
    left: -60,
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: 'rgba(20, 98, 87, 0.08)',
  },
  bottomGlow: {
    position: 'absolute',
    bottom: -100,
    right: -20,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: 'rgba(208, 171, 107, 0.08)',
  },
  meshOne: {
    position: 'absolute',
    top: 120,
    right: 24,
    width: 104,
    height: 104,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)',
    transform: [{ rotate: '14deg' }],
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  meshTwo: {
    position: 'absolute',
    bottom: 180,
    left: 18,
    width: 88,
    height: 88,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(20, 98, 87, 0.08)',
    transform: [{ rotate: '-12deg' }],
    backgroundColor: theme.colors.card,
    opacity: 0.28,
  },
});
