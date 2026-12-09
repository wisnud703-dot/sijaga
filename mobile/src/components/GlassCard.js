import React, { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors } from '../ui/theme';

export function GlassCard({ children, style, innerStyle, onPress, intensity = 38 }) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (val) =>
    Animated.spring(scale, { toValue: val, useNativeDriver: true, speed: 30, bounciness: 5 }).start();

  const card = (
    <View style={[styles.wrapper, style]}>
      <BlurView
        intensity={Platform.OS === 'android' ? Math.min(intensity, 26) : intensity}
        tint="light"
        experimentalBlurMethod="dimezisBlurView"
        style={styles.blur}
      >
        <View style={[styles.inner, innerStyle]}>{children}</View>
      </BlurView>
    </View>
  );

  if (!onPress) return card;

  return (
    <Pressable onPress={onPress} onPressIn={() => animate(0.975)} onPressOut={() => animate(1)}>
      <Animated.View style={{ transform: [{ scale }] }}>{card}</Animated.View>
    </Pressable>
  );
}

export function FadeInView({ children, delay = 0, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 380, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 380, delay, useNativeDriver: true }),
    ]).start();
  }, [delay]);

  return <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glassBg,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  blur: { width: '100%' },
  inner: { padding: 16 },
});
