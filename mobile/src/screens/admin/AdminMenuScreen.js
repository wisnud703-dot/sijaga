import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import { useAuth } from '../../context/AuthContext';
import { colors, useResponsive } from '../../ui/theme';

export default function AdminMenuScreen({ navigation }) {
  const { user, puskesmas } = useAuth();
  const { contentMaxWidth, padding } = useResponsive();

  const items = [
    {
      title: 'Jadwal Kontrol Pasien',
      sub: 'Buat jadwal kontrol, tandai kehadiran & keterlambatan',
      icon: 'calendar',
      bg: colors.softSky,
      color: colors.sky,
      route: 'JadwalKontrol',
    },
    {
      title: 'Laporan & Export Data',
      sub: 'Kepatuhan obat, perkembangan berat badan & export CSV',
      icon: 'bar-chart-2',
      bg: colors.softTeal,
      color: colors.primaryDark,
      route: 'Laporan',
    },
    {
      title: 'Kirim Notifikasi Informasi',
      sub: 'Kirim pengumuman & edukasi ke semua atau pasien tertentu',
      icon: 'send',
      bg: colors.softSuccess,
      color: '#047857',
      route: 'BroadcastNotif',
    },
    {
      title: 'Pengaturan Puskesmas & Akun',
      sub: 'Profil Puskesmas, manajemen akun admin, kata sandi & logout',
      icon: 'settings',
      bg: colors.softWarning,
      color: colors.warning,
      route: 'Pengaturan',
    },
  ];

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}>
          <FadeInView delay={0}>
            <GlassHeader
              tag="MENU ADMIN PUSKESMAS"
              title="Fitur Lanjutan"
              subtitle={`${puskesmas?.name || 'TB Care'} • ${user?.name}`}
            />
          </FadeInView>

          {items.map((item, idx) => (
            <FadeInView key={item.route} delay={(idx + 1) * 65}>
              <GlassCard onPress={() => navigation.navigate(item.route)}>
                <View style={styles.row}>
                  <View style={[styles.iconBox, { backgroundColor: item.bg }]}>
                    <Feather name={item.icon} size={22} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.sub}>{item.sub}</Text>
                  </View>
                  <Feather name="chevron-right" size={20} color={colors.subtle} />
                </View>
              </GlassCard>
            </FadeInView>
          ))}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 12, paddingBottom: 110 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBox: { width: 46, height: 46, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 12, color: colors.muted, marginTop: 3 },
});
