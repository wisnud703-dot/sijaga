import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import 'dayjs/locale/id';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import GradientButton from '../../components/GradientButton';
import ChipSelector from '../../components/ChipSelector';
import LoadingScreen from '../../components/LoadingScreen';
import { pasienConfirmTaken, pasienGetHistory, pasienGetTodaySchedule } from '../../services/api';
import { colors, MED_STATUS_STYLE, useResponsive } from '../../ui/theme';

export default function PasienMedicationScreen() {
  const { contentMaxWidth, padding } = useResponsive();
  const [tab, setTab] = useState('hari_ini');
  const [todayLogs, setTodayLogs] = useState([]);
  const [medications, setMedications] = useState([]);
  const [history, setHistory] = useState({ logs: [], summary: null });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const [todayRes, histRes] = await Promise.all([pasienGetTodaySchedule(), pasienGetHistory()]);
    setTodayLogs(todayRes.data.logs || []);
    setMedications(todayRes.data.medications || []);
    setHistory(histRes.data);
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { load().catch(() => setLoading(false)); }, []));

  const confirmLog = (log) => {
    Alert.alert('Konfirmasi Minum Obat', `Apakah Anda sudah meminum ${log.medication?.name}?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Sudah Diminum',
        onPress: async () => {
          try {
            await pasienConfirmTaken(log.id);
            await load();
            Alert.alert('Berhasil', 'Konfirmasi minum obat telah tercatat!');
          } catch (err) {
            Alert.alert('Gagal', err.message || 'Tidak dapat mencatat konfirmasi');
          }
        },
      },
    ]);
  };

  if (loading) return <LoadingScreen message="Memuat jadwal minum obat..." />;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0}>
            <GlassHeader
              tag="MONITORING OBAT"
              title="Jadwal & Konfirmasi"
              subtitle={dayjs().locale('id').format('dddd, D MMMM YYYY')}
            />
          </FadeInView>

          <ChipSelector
            value={tab}
            onChange={setTab}
            options={[
              { value: 'hari_ini', label: 'Jadwal Hari Ini' },
              { value: 'daftar_obat', label: 'Daftar Obat' },
              { value: 'riwayat', label: 'Riwayat Minum' },
            ]}
          />

          {tab === 'hari_ini' && (
            <>
              {todayLogs.length === 0 ? (
                <GlassCard><Text style={styles.empty}>Tidak ada jadwal minum obat untuk hari ini.</Text></GlassCard>
              ) : (
                todayLogs.map((item, idx) => {
                  const st = MED_STATUS_STYLE[item.status] || MED_STATUS_STYLE.menunggu;
                  return (
                    <FadeInView key={item.id} delay={idx * 60}>
                      <GlassCard>
                        <View style={styles.rowTop}>
                          <View style={styles.timePill}>
                            <Feather name="clock" size={14} color={colors.primaryDark} />
                            <Text style={styles.timeText}>{item.scheduledTime.slice(0, 5)}</Text>
                          </View>
                          <View style={[styles.badge, { backgroundColor: st.bg }]}>
                            <Text style={[styles.badgeText, { color: st.text }]}>{st.label}</Text>
                          </View>
                        </View>
                        <Text style={styles.medName}>{item.medication?.name}</Text>
                        {!!item.medication?.dosage && <Text style={styles.sub}>Dosis: {item.medication.dosage}</Text>}
                        {!!item.medication?.instructions && <Text style={styles.sub}>{item.medication.instructions}</Text>}
                        {item.takenAt && (
                          <Text style={styles.takenAt}>Dikonfirmasi pukul {dayjs(item.takenAt).format('HH:mm')}</Text>
                        )}
                        {item.status === 'menunggu' && (
                          <GradientButton
                            title="Konfirmasi Sudah Minum"
                            icon="check"
                            variant="success"
                            compact
                            style={{ marginTop: 12 }}
                            onPress={() => confirmLog(item)}
                          />
                        )}
                      </GlassCard>
                    </FadeInView>
                  );
                })
              )}
            </>
          )}

          {tab === 'daftar_obat' && (
            <>
              {medications.length === 0 ? (
                <GlassCard><Text style={styles.empty}>Belum ada resep obat aktif.</Text></GlassCard>
              ) : (
                medications.map((m, idx) => (
                  <FadeInView key={m.id} delay={idx * 60}>
                    <GlassCard>
                      <Text style={styles.medName}>{m.name}</Text>
                      <Text style={styles.sub}>Dosis: {m.dosage || '-'} • {m.frequencyPerDay}x sehari</Text>
                      <Text style={styles.sub}>Periode: {m.startDate} s/d {m.endDate} ({m.durationDays} hari)</Text>
                      {!!m.instructions && <Text style={styles.sub}>Aturan: {m.instructions}</Text>}
                      <View style={styles.scheduleWrap}>
                        {(m.schedules || []).map((s) => (
                          <View key={s.id} style={styles.timePill}>
                            <Text style={styles.timeText}>{s.time.slice(0, 5)} ({s.label || 'Jadwal'})</Text>
                          </View>
                        ))}
                      </View>
                    </GlassCard>
                  </FadeInView>
                ))
              )}
            </>
          )}

          {tab === 'riwayat' && (
            <>
              {history.summary && (
                <GlassCard>
                  <View style={styles.summaryRow}>
                    <View style={styles.sumItem}>
                      <Text style={[styles.sumNum, { color: colors.primaryDark }]}>{history.summary.adherenceRate}%</Text>
                      <Text style={styles.sumLbl}>Kepatuhan</Text>
                    </View>
                    <View style={styles.sumItem}>
                      <Text style={[styles.sumNum, { color: colors.success }]}>{history.summary.diminum}</Text>
                      <Text style={styles.sumLbl}>Diminum</Text>
                    </View>
                    <View style={styles.sumItem}>
                      <Text style={[styles.sumNum, { color: colors.danger }]}>{history.summary.terlewat}</Text>
                      <Text style={styles.sumLbl}>Terlewat</Text>
                    </View>
                  </View>
                </GlassCard>
              )}
              {(history.logs || []).length === 0 ? (
                <GlassCard><Text style={styles.empty}>Belum ada riwayat minum obat.</Text></GlassCard>
              ) : (
                history.logs.map((l) => {
                  const st = MED_STATUS_STYLE[l.status] || MED_STATUS_STYLE.menunggu;
                  return (
                    <GlassCard key={l.id} innerStyle={{ padding: 13 }}>
                      <View style={styles.rowTop}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.medName}>{l.medication?.name}</Text>
                          <Text style={styles.sub}>
                            {dayjs(l.scheduledDate).locale('id').format('D MMM YYYY')} • {l.scheduledTime.slice(0, 5)}
                          </Text>
                        </View>
                        <View style={[styles.badge, { backgroundColor: st.bg }]}>
                          <Text style={[styles.badgeText, { color: st.text }]}>{st.label}</Text>
                        </View>
                      </View>
                    </GlassCard>
                  );
                })
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  timePill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.softTeal, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  timeText: { fontSize: 12, fontWeight: '800', color: colors.primaryDark },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  medName: { fontSize: 16, fontWeight: '800', color: colors.ink, marginTop: 8 },
  sub: { fontSize: 13, color: colors.muted, marginTop: 3 },
  takenAt: { fontSize: 12, color: colors.success, fontWeight: '700', marginTop: 6 },
  scheduleWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around' },
  sumItem: { alignItems: 'center' },
  sumNum: { fontSize: 22, fontWeight: '800' },
  sumLbl: { fontSize: 11, color: colors.muted, marginTop: 2 },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 14 },
});
