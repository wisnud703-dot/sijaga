import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Feather from '@expo/vector-icons/Feather';
import { gradients } from '../ui/theme';

export default function LoadingScreen({ message = 'Memuat data TB Care...' }) {
  const pulse = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const floatY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }).start();

    const pulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );

    const floatAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, { toValue: -8, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatY, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );

    const progressAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
        Animated.timing(progress, { toValue: 0.18, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
      ])
    );

    pulseAnim.start();
    floatAnim.start();
    progressAnim.start();

    return () => {
      pulseAnim.stop();
      floatAnim.stop();
      progressAnim.stop();
    };
  }, []);

  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.42] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0.06] });
  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['18%', '92%'] });

  return (
    <LinearGradient colors={gradients.loading} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.root}>
      <View pointerEvents="none" style={[styles.orb, styles.orb1]} />
      <View pointerEvents="none" style={[styles.orb, styles.orb2]} />
      <Animated.View style={[styles.center, { opacity: fade }]}>
        <Animated.View style={[styles.logoWrap, { transform: [{ translateY: floatY }] }]}>
          <Animated.View style={[styles.pulseRing, { transform: [{ scale: ringScale }], opacity: ringOpacity }]} />
          <BlurView intensity={35} tint="light" style={styles.glassBadge}>
            <Feather name="activity" size={42} color="#FFFFFF" />
          </BlurView>
        </Animated.View>

        <Text style={styles.title}>TB Care</Text>
        <Text style={styles.subtitle}>Monitoring System • Pasien TB & Puskesmas</Text>

        <View style={styles.barTrack}>
          <Animated.View style={[styles.barFill, { width: barWidth }]} />
        </View>
        <Text style={styles.status}>{message}</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  orb: { position: 'absolute', borderRadius: 999 },
  orb1: { width: 260, height: 260, top: -70, left: -70, backgroundColor: 'rgba(56, 189, 248, 0.22)' },
  orb2: { width: 280, height: 280, bottom: -80, right: -80, backgroundColor: 'rgba(45, 212, 191, 0.22)' },
  center: { alignItems: 'center', width: '100%', maxWidth: 320 },
  logoWrap: { width: 114, height: 114, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  pulseRing: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    borderColor: '#5EEAD4',
    backgroundColor: 'rgba(94, 234, 212, 0.16)',
  },
  glassBadge: {
    width: 88,
    height: 88,
    borderRadius: 28,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  title: { fontSize: 34, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.6 },
  subtitle: { fontSize: 13, color: '#CCFBF1', marginTop: 6, textAlign: 'center' },
  barTrack: {
    width: '82%',
    height: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    marginTop: 28,
  },
  barFill: { height: 6, borderRadius: 99, backgroundColor: '#5EEAD4' },
  status: { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 12 },
});
