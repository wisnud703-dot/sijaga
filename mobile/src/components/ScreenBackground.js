import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { gradients } from '../ui/theme';

export default function ScreenBackground({ children }) {
  return (
    <LinearGradient colors={gradients.surface} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.root}>
      <View pointerEvents="none" style={[styles.orb, styles.orbTop]} />
      <View pointerEvents="none" style={[styles.orb, styles.orbMid]} />
      <View pointerEvents="none" style={[styles.orb, styles.orbBottom]} />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  orb: { position: 'absolute', borderRadius: 999 },
  orbTop: { width: 260, height: 260, top: -90, right: -70, backgroundColor: 'rgba(14, 165, 233, 0.17)' },
  orbMid: { width: 200, height: 200, top: '38%', left: -90, backgroundColor: 'rgba(20, 184, 166, 0.13)' },
  orbBottom: { width: 280, height: 280, bottom: -90, right: -60, backgroundColor: 'rgba(16, 185, 129, 0.15)' },
});
