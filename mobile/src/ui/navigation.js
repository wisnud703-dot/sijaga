import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import Feather from '@expo/vector-icons/Feather';
import { colors } from './theme';

const ICONS = {
  Dashboard: 'grid',
  Obat: 'check-square',
  Kesehatan: 'heart',
  Kontrol: 'calendar',
  Pasien: 'users',
  Pengobatan: 'clipboard',
  Monitoring: 'activity',
  Menu: 'menu',
};

export const tabOptions = ({ route }) => ({
  headerShown: false,
  tabBarActiveTintColor: colors.primaryDark,
  tabBarInactiveTintColor: colors.subtle,
  tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: 4 },
  tabBarStyle: {
    position: 'absolute',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.75)',
    backgroundColor: Platform.OS === 'ios' ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.92)',
    height: Platform.OS === 'ios' ? 84 : 66,
    paddingTop: 6,
    elevation: 10,
  },
  tabBarBackground: () => (
    <BlurView intensity={55} tint="light" style={StyleSheet.absoluteFill} />
  ),
  tabBarIcon: ({ color, size }) => (
    <Feather name={ICONS[route.name] || 'circle'} size={size - 2} color={color} />
  ),
});

export const stackOptions = {
  headerStyle: { backgroundColor: '#E8F7F9' },
  headerTintColor: colors.ink,
  headerTitleStyle: { fontWeight: '800', fontSize: 17 },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: 'transparent' },
};
