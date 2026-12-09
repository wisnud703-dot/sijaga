import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import 'dayjs/locale/id';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GradientButton from '../../components/GradientButton';
import LoadingScreen from '../../components/LoadingScreen';
import { useAuth } from '../../context/AuthContext';
import { pasienConfirmTaken, pasienGetDashboard } from '../../services/api';
import { colors, gradients, PHASE_LABELS, TREATMENT_STATUS_LABELS, useResponsive } from '../../ui/theme';

export default function PasienDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const { isTablet, contentMaxWidth, padding } = useResponsive();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const res = await pasienGetDashboard();
    setData(res.data);
  };

  useFocusEffect(useCallback(() => { load().catch(() => {}); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await load().catch(() => {});
    setRefreshing(false);
  };

  const handleQuickConfirm = (log) => {
    Alert.alert('Konfirmasi Minum Obat', `Konfirmasi sudah minum ${log.medication?.name || 'Obat TB'}?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Ya, Sudah Minum',
        onPress: async () => {
          try {
            await pasienConfirmTaken(log.id);
            await load();
            Alert.alert('Tercatat', 'Terima kasih telah minum obat tepat waktu!');
          } catch (err) {
            Alert.alert('Gagal', err.message || 'Tidak dapat mencatat konfirmasi');
          }
        },
      },
    ]);
  };

  if (!data) return <LoadingScreen message="Memuat dashboard pengobatan TB..." />;

  const { treatment, todaySummary, nextMedication, nextControl, unreadNotifications } = data;
  const statusInfo = TREATMENT_STATUS_LABELS[treatment.status] || TREATMENT_STATUS_LABELS.dalam_pengobatan;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0} style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.date}>{dayjs().locale('id').format('dddd, D MMMM YYYY')}</Text>
              <Text style={styles.greeting}>Halo, {user?.name?.split(' ')[0]}</Text>
            </View>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('Menu', { screen: 'Notifikasi' })}
            >
              <Feather name="bell" size={20} color={colors.ink} />
              {unreadNotifications > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadNotifications > 9 ? '9+' : unreadNotifications}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('Menu', { screen: 'ProfilSaya' })}
            >
              <Feather name="user" size={20} color={colors.ink} />
            </TouchableOpacity>
          </FadeInView>

          <FadeInView delay={70}>
            <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroCard}>
              <View style={styles.heroTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.heroTag}>{PHASE_LABELS[treatment.phase] || 'Pengobatan TB'}</Text>
                  <Text style={styles.heroTitle}>{treatment.diagnosis}</Text>
                </View>
                <View style={styles.glassPill}>
                  <Text style={styles.glassPillText}>{statusInfo.label}</Text>
                </View>
              </View>

              <View style={styles.statsStrip}>
                <View style={styles.statBox}>
                  <Text style={styles.statVal}>{treatment.adherenceRate}%</Text>
                  <Text style={styles.statLbl}>Kepatuhan</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statVal}>{todaySummary.taken}/{todaySummary.total}</Text>
                  <Text style={styles.statLbl}>Obat Hari Ini</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statVal}>{treatment.latestWeight ? `${treatment.latestWeight} kg` : '-'}</Text>
                  <Text style={styles.statLbl}>Berat Badan</Text>
                </View>
              </View>

              <Text style={styles.heroFoot}>
                Progres Durasi: Hari ke-{treatment.elapsedDays} dari {treatment.durationDays} hari ({treatment.progressPercent}%)
              </Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.min(100, treatment.progressPercent)}%` }]} />
              </View>
            </LinearGradient>
          </FadeInView>

          <View style={[styles.grid, isTablet && styles.gridRow]}>
            <FadeInView delay={140} style={{ flex: 1 }}>
              <GlassCard>
                <View style={styles.cardHead}>
                  <View style={[styles.miniIcon, { backgroundColor: colors.softTeal }]}>
                    <Feather name="clock" size={18} color={colors.primaryDark} />
                  </View>
                  <Text style={styles.cardTitle}>Jadwal Minum Obat Berikutnya</Text>
                </View>
                {nextMedication ? (
                  <>
                    <Text style={styles.bigTime}>{nextMedication.scheduledTime.slice(0, 5)}</Text>
                    <Text style={styles.medName}>
                      {nextMedication.medication?.name} {nextMedication.medication?.dosage ? `• ${nextMedication.medication.dosage}` : ''}
                    </Text>
                    {!!nextMedication.medication?.instructions && (
                      <Text style={styles.muted}>{nextMedication.medication.instructions}</Text>
                    )}
                    <GradientButton
                      title="Konfirmasi Sudah Minum"
                      icon="check-circle"
                      variant="success"
                      style={{ marginTop: 14 }}
                      onPress={() => handleQuickConfirm(nextMedication)}
                    />
                  </>
                ) : (
                  <View style={styles.doneBox}>
                    <Feather name="check-circle" size={22} color={colors.success} />
                    <Text style={styles.muted}>Semua jadwal minum obat hari ini sudah selesai!</Text>
                  </View>
                )}
              </GlassCard>
            </FadeInView>

            <FadeInView delay={210} style={{ flex: 1 }}>
              <GlassCard onPress={() => navigation.navigate('Kontrol')}>
                <View style={styles.cardHead}>
                  <View style={[styles.miniIcon, { backgroundColor: colors.softSky }]}>
                    <Feather name="calendar" size={18} color={colors.sky} />
                  </View>
                  <Text style={styles.cardTitle}>Jadwal Kontrol Berikutnya</Text>
                </View>
                {nextControl ? (
                  <>
                    <Text style={[styles.bigTime, { color: colors.sky }]}>
                      {dayjs(nextControl.scheduledDate).locale('id').format('D MMM YYYY')}
                    </Text>
                    <Text style={styles.medName}>
                      {nextControl.location} • {nextControl.scheduledTime?.slice(0, 5)}
                    </Text>
                    <Text style={styles.muted}>{nextControl.purpose}</Text>
                    {nextControl.status === 'terlambat' && (
                      <Text style={styles.lateWarn}>Jadwal kontrol terlambat! Segera kunjungi Puskesmas.</Text>
                    )}
                  </>
                ) : (
                  <Text style={styles.muted}>Belum ada jadwal kontrol berikutnya dari Puskesmas.</Text>
                )}
              </GlassCard>
            </FadeInView>
          </View>

          <FadeInView delay={270}>
            <Text style={styles.sectionLabel}>Akses Cepat</Text>
            <View style={styles.quickGrid}>
              {[
                { label: 'Monitoring Obat', icon: 'check-square', color: colors.primary, onPress: () => navigation.navigate('Obat') },
                { label: 'Lapor Kesehatan', icon: 'heart', color: '#E11D48', onPress: () => navigation.navigate('Kesehatan') },
                { label: 'Profil Saya', icon: 'user', color: colors.sky, onPress: () => navigation.navigate('Menu', { screen: 'ProfilSaya' }) },
                { label: 'Notifikasi', icon: 'bell', color: colors.warning, onPress: () => navigation.navigate('Menu', { screen: 'Notifikasi' }) },
              ].map((q) => (
                <GlassCard key={q.label} style={styles.quickItem} innerStyle={styles.quickInner} onPress={q.onPress}>
                  <Feather name={q.icon} size={20} color={q.color} />
                  <Text style={styles.quickText}>{q.label}</Text>
                </GlassCard>
              ))}
            </View>
          </FadeInView>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  greeting: { fontSize: 26, fontWeight: '800', color: colors.ink, letterSpacing: -0.6 },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: colors.glassBg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  notifBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  heroCard: { borderRadius: 24, padding: 20, elevation: 6 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  heroTag: { color: '#CCFBF1', fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  heroTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '800', marginTop: 4 },
  glassPill: { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 99, paddingHorizontal: 11, paddingVertical: 5 },
  glassPillText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  statsStrip: { flexDirection: 'row', gap: 8, marginTop: 16 },
  statBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 14, padding: 10, alignItems: 'center' },
  statVal: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  statLbl: { color: 'rgba(255,255,255,0.85)', fontSize: 11, marginTop: 2 },
  heroFoot: { color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 14 },
  track: { height: 7, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.24)', marginTop: 8, overflow: 'hidden' },
  fill: { height: 7, borderRadius: 99, backgroundColor: '#5EEAD4' },
  grid: { gap: 14 },
  gridRow: { flexDirection: 'row' },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  miniIcon: { width: 34, height: 34, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.ink, flex: 1 },
  bigTime: { fontSize: 24, fontWeight: '800', color: colors.primaryDark },
  medName: { fontSize: 15, fontWeight: '700', color: colors.ink, marginTop: 4 },
  muted: { fontSize: 13, color: colors.muted, marginTop: 4, lineHeight: 19 },
  doneBox: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  lateWarn: { fontSize: 12, fontWeight: '700', color: colors.danger, marginTop: 8 },
  sectionLabel: { fontSize: 15, fontWeight: '800', color: colors.ink, marginBottom: 10 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  quickItem: { width: '48.3%', borderRadius: 16 },
  quickInner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  quickText: { fontSize: 13, fontWeight: '700', color: colors.ink, flexShrink: 1 },
});
