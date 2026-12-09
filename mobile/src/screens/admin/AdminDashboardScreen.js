import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import 'dayjs/locale/id';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import LoadingScreen from '../../components/LoadingScreen';
import { useAuth } from '../../context/AuthContext';
import { adminGetDashboard } from '../../services/api';
import { colors, gradients, useResponsive } from '../../ui/theme';

export default function AdminDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const { isTablet, contentMaxWidth, padding } = useResponsive();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const res = await adminGetDashboard();
    setData(res.data);
  };

  useFocusEffect(useCallback(() => { load().catch(() => {}); }, []));

  if (!data) return <LoadingScreen message="Memuat dashboard Admin Puskesmas..." />;

  const { stats, lateControls, unconfirmedPatients, puskesmas } = data;

  const kpis = [
    { label: 'Total Pasien TB', value: stats.totalPatients, icon: 'users', color: colors.sky, bg: colors.softSky, onPress: () => navigation.navigate('Pasien') },
    { label: 'Dalam Pengobatan', value: stats.activeTreatmentCount, icon: 'activity', color: colors.primaryDark, bg: colors.softTeal, onPress: () => navigation.navigate('Pengobatan') },
    { label: 'Terlambat Kontrol', value: stats.lateControlCount, icon: 'alert-circle', color: colors.danger, bg: colors.softDanger, onPress: () => navigation.navigate('Menu', { screen: 'JadwalKontrol' }) },
    { label: 'Belum Konfirmasi Obat', value: stats.unconfirmedTodayCount, icon: 'clock', color: colors.warning, bg: colors.softWarning, onPress: () => navigation.navigate('Monitoring') },
  ];

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0} style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.tag}>ADMIN PUSKESMAS • TB CARE</Text>
              <Text style={styles.title}>{puskesmas?.name || 'Poli TB Puskesmas'}</Text>
              <Text style={styles.sub}>Petugas: {user?.name}</Text>
            </View>
            <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.navigate('Menu', { screen: 'BroadcastNotif' })}>
              <Feather name="send" size={19} color={colors.primaryDark} />
            </TouchableOpacity>
          </FadeInView>

          <FadeInView delay={70}>
            <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
              <Text style={styles.heroTag}>{dayjs().locale('id').format('dddd, D MMMM YYYY')}</Text>
              <Text style={styles.heroTitle}>Ringkasan Pemantauan TB</Text>
              <Text style={styles.heroSub}>
                {stats.unreviewedReports > 0
                  ? `Terdapat ${stats.unreviewedReports} laporan kesehatan pasien yang menunggu tinjauan petugas.`
                  : 'Semua laporan kesehatan pasien sudah ditinjau.'}
              </Text>
            </LinearGradient>
          </FadeInView>

          <View style={styles.kpiGrid}>
            {kpis.map((k, idx) => (
              <FadeInView key={k.label} delay={110 + idx * 45} style={[styles.kpiCell, isTablet && { width: '23.8%' }]}>
                <GlassCard onPress={k.onPress} innerStyle={styles.kpiInner}>
                  <View style={[styles.kpiIcon, { backgroundColor: k.bg }]}>
                    <Feather name={k.icon} size={18} color={k.color} />
                  </View>
                  <Text style={styles.kpiVal}>{k.value}</Text>
                  <Text style={styles.kpiLbl}>{k.label}</Text>
                </GlassCard>
              </FadeInView>
            ))}
          </View>

          <FadeInView delay={260}>
            <GlassCard>
              <View style={styles.secHead}>
                <Text style={styles.secTitle}>Pasien Terlambat Kontrol</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Menu', { screen: 'JadwalKontrol' })}>
                  <Text style={styles.link}>Kelola</Text>
                </TouchableOpacity>
              </View>
              {lateControls.length === 0 ? (
                <Text style={styles.empty}>Tidak ada pasien yang terlambat kontrol.</Text>
              ) : (
                lateControls.map((c) => (
                  <View key={c.id} style={styles.listRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowTitle}>{c.patient?.name}</Text>
                      <Text style={styles.rowSub}>
                        Jadwal: {dayjs(c.scheduledDate).locale('id').format('D MMM YYYY')} • {c.purpose}
                      </Text>
                    </View>
                    <View style={styles.dangerBadge}>
                      <Text style={styles.dangerText}>Terlambat</Text>
                    </View>
                  </View>
                ))
              )}
            </GlassCard>
          </FadeInView>

          <FadeInView delay={320}>
            <GlassCard>
              <View style={styles.secHead}>
                <Text style={styles.secTitle}>Belum Konfirmasi Minum Obat Hari Ini</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Monitoring')}>
                  <Text style={styles.link}>Lihat Semua</Text>
                </TouchableOpacity>
              </View>
              {unconfirmedPatients.length === 0 ? (
                <Text style={styles.empty}>Semua pasien telah mengonfirmasi obat hari ini.</Text>
              ) : (
                unconfirmedPatients.map((p) => (
                  <View key={p.patientId} style={styles.listRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowTitle}>{p.name}</Text>
                      <Text style={styles.rowSub}>
                        {p.medicationName} • Jadwal {p.scheduledTime?.slice(0, 5)}
                      </Text>
                    </View>
                    <View style={styles.warnBadge}>
                      <Text style={styles.warnText}>{p.status === 'terlewat' ? 'Terlewat' : 'Menunggu'}</Text>
                    </View>
                  </View>
                ))
              )}
            </GlassCard>
          </FadeInView>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tag: { fontSize: 11, fontWeight: '800', color: colors.primaryDark, letterSpacing: 1 },
  title: { fontSize: 23, fontWeight: '800', color: colors.ink, marginTop: 2 },
  sub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  bellBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: colors.glassBg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hero: { borderRadius: 24, padding: 20, elevation: 5 },
  heroTag: { color: '#CCFBF1', fontSize: 12, fontWeight: '700' },
  heroTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: '800', marginTop: 4 },
  heroSub: { color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 6, lineHeight: 19 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  kpiCell: { width: '48.3%' },
  kpiInner: { padding: 14 },
  kpiIcon: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  kpiVal: { fontSize: 24, fontWeight: '800', color: colors.ink },
  kpiLbl: { fontSize: 12, color: colors.muted, fontWeight: '600', marginTop: 2 },
  secHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  secTitle: { fontSize: 15, fontWeight: '800', color: colors.ink },
  link: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  rowSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  dangerBadge: { backgroundColor: colors.softDanger, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  dangerText: { fontSize: 11, fontWeight: '700', color: colors.danger },
  warnBadge: { backgroundColor: colors.softWarning, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  warnText: { fontSize: 11, fontWeight: '700', color: '#B45309' },
  empty: { fontSize: 13, color: colors.muted, paddingVertical: 8 },
});
