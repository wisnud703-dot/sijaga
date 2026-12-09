import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import { useAuth } from '../../context/AuthContext';
import { colors, useResponsive } from '../../ui/theme';

export default function PasienMenuScreen({ navigation }) {
  const { user, puskesmas } = useAuth();
  const { contentMaxWidth, padding } = useResponsive();

  const items = [
    {
      title: 'Profil Saya',
      sub: 'Data identitas pasien & informasi pengobatan TB',
      icon: 'user',
      bg: colors.softTeal,
      color: colors.primaryDark,
      route: 'ProfilSaya',
    },
    {
      title: 'Notifikasi',
      sub: 'Pengingat minum obat, kontrol & info dari Puskesmas',
      icon: 'bell',
      bg: colors.softSky,
      color: colors.sky,
      route: 'Notifikasi',
    },
    {
      title: 'Pengaturan',
      sub: 'Ubah profil, ubah kata sandi & logout',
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
            <GlassHeader tag="MENU PASIEN TB" title="Menu Lainnya" subtitle={user?.name} />
          </FadeInView>

          {items.map((item, idx) => (
            <FadeInView key={item.route} delay={(idx + 1) * 70}>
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

          {!!puskesmas && (
            <FadeInView delay={300}>
              <GlassCard>
                <Text style={styles.pkmTag}>PUSKESMAS PENDAMPING</Text>
                <Text style={styles.title}>{puskesmas.name}</Text>
                {!!puskesmas.address && <Text style={styles.sub}>{puskesmas.address}</Text>}
                {!!puskesmas.phone && <Text style={styles.sub}>Telp: {puskesmas.phone}</Text>}
                {!!puskesmas.operatingHours && <Text style={styles.sub}>Jam: {puskesmas.operatingHours}</Text>}
              </GlassCard>
            </FadeInView>
          )}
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
  pkmTag: { fontSize: 11, fontWeight: '800', color: colors.primaryDark, marginBottom: 4 },
});
