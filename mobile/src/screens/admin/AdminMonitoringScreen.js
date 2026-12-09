import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import 'dayjs/locale/id';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import ChipSelector from '../../components/ChipSelector';
import GradientButton from '../../components/GradientButton';
import LoadingScreen from '../../components/LoadingScreen';
import {
  adminGetHealthReportsMonitoring,
  adminGetMedicationMonitoring,
  adminReviewHealthReport,
} from '../../services/api';
import { colors, MED_STATUS_STYLE, SEVERITY_STYLE, useResponsive } from '../../ui/theme';

export default function AdminMonitoringScreen({ navigation }) {
  const { contentMaxWidth, padding } = useResponsive();
  const [tab, setTab] = useState('obat');
  const [medPatients, setMedPatients] = useState([]);
  const [healthReports, setHealthReports] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const [mRes, hRes] = await Promise.all([
      adminGetMedicationMonitoring(),
      adminGetHealthReportsMonitoring(),
    ]);
    setMedPatients(mRes.data.patients || []);
    setHealthReports(hRes.data.reports || []);
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { load().catch(() => setLoading(false)); }, []));

  const handleReview = async (reportId) => {
    try {
      await adminReviewHealthReport(reportId, {
        adminResponse: replyText[reportId] || 'Laporan kondisi Anda telah kami terima dan tinjau.',
      });
      await load();
      Alert.alert('Terkirim', 'Tanggapan berhasil dikirim ke notifikasi pasien.');
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat mengirim tanggapan');
    }
  };

  if (loading) return <LoadingScreen message="Memuat monitoring pasien TB..." />;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0}>
            <GlassHeader
              tag="MONITORING PASIEN"
              title="Kepatuhan & Kondisi"
              subtitle={dayjs().locale('id').format('dddd, D MMMM YYYY')}
            />
          </FadeInView>

          <ChipSelector
            value={tab}
            onChange={setTab}
            options={[
              { value: 'obat', label: `Minum Obat Hari Ini (${medPatients.length})` },
              { value: 'kesehatan', label: `Laporan Kesehatan (${healthReports.length})` },
            ]}
          />

          {tab === 'obat' && (
            <>
              {medPatients.map((p, idx) => {
                const logs = p.medicationLogs || [];
                const taken = logs.filter((l) => l.status === 'diminum').length;
                return (
                  <FadeInView key={p.id} delay={idx * 45}>
                    <GlassCard onPress={() => navigation.navigate('Pasien', { screen: 'AdminPatientDetail', params: { patientId: p.id } })}>
                      <View style={styles.topRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.name}>{p.name}</Text>
                          <Text style={styles.sub}>
                            {p.profile?.diagnosis || 'TB Paru'} • BB Terkini: {p.profile?.latestWeight ?? '-'} kg
                          </Text>
                        </View>
                        <View style={styles.countPill}>
                          <Text style={styles.countText}>{taken}/{logs.length} Diminum</Text>
                        </View>
                      </View>
                      {logs.length === 0 ? (
                        <Text style={styles.muted}>Tidak ada jadwal obat hari ini.</Text>
                      ) : (
                        logs.map((l) => {
                          const st = MED_STATUS_STYLE[l.status] || MED_STATUS_STYLE.menunggu;
                          return (
                            <View key={l.id} style={styles.logRow}>
                              <Text style={styles.logName}>
                                {l.scheduledTime.slice(0, 5)} • {l.medication?.name}
                              </Text>
                              <View style={[styles.badge, { backgroundColor: st.bg }]}>
                                <Text style={[styles.badgeText, { color: st.text }]}>{st.label}</Text>
                              </View>
                            </View>
                          );
                        })
                      )}
                    </GlassCard>
                  </FadeInView>
                );
              })}
            </>
          )}

          {tab === 'kesehatan' && (
            <>
              {healthReports.length === 0 ? (
                <GlassCard><Text style={styles.empty}>Belum ada laporan kesehatan dari pasien.</Text></GlassCard>
              ) : (
                healthReports.map((r, idx) => {
                  const sev = SEVERITY_STYLE[r.sideEffectSeverity] || SEVERITY_STYLE.tidak_ada;
                  return (
                    <FadeInView key={r.id} delay={idx * 45}>
                      <GlassCard>
                        <View style={styles.topRow}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.name}>{r.patient?.name}</Text>
                            <Text style={styles.sub}>{dayjs(r.reportDate).locale('id').format('D MMMM YYYY')}</Text>
                          </View>
                          <View style={[styles.badge, { backgroundColor: sev.bg }]}>
                            <Text style={[styles.badgeText, { color: sev.text }]}>Efek: {sev.label}</Text>
                          </View>
                        </View>

                        {r.weightKg != null && (
                          <Text style={styles.line}>
                            Berat Badan: <Text style={styles.bold}>{r.weightKg} kg</Text> (Awal: {r.patient?.profile?.initialWeight ?? '-'} kg)
                          </Text>
                        )}
                        {r.symptoms?.length > 0 && <Text style={styles.line}>Gejala: {r.symptoms.join(', ')}</Text>}
                        {!!r.symptomNotes && <Text style={styles.note}>{r.symptomNotes}</Text>}
                        {r.sideEffects?.length > 0 && <Text style={styles.line}>Efek samping: {r.sideEffects.join(', ')}</Text>}
                        {!!r.sideEffectNotes && <Text style={styles.note}>{r.sideEffectNotes}</Text>}

                        {r.isReviewed ? (
                          <View style={styles.reviewedBox}>
                            <Text style={styles.reviewedTag}>Sudah Ditanggapi Petugas</Text>
                            <Text style={styles.reviewedText}>{r.adminResponse}</Text>
                          </View>
                        ) : (
                          <View style={{ marginTop: 10, gap: 8 }}>
                            <TextInput
                              style={styles.input}
                              placeholder="Tulis saran / tanggapan untuk pasien..."
                              placeholderTextColor={colors.subtle}
                              value={replyText[r.id] || ''}
                              onChangeText={(v) => setReplyText({ ...replyText, [r.id]: v })}
                            />
                            <GradientButton title="Kirim Tanggapan ke Pasien" icon="send" compact onPress={() => handleReview(r.id)} />
                          </View>
                        )}
                      </GlassCard>
                    </FadeInView>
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
  scroll: { width: '100%', alignSelf: 'center', gap: 12, paddingBottom: 110 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  countPill: { backgroundColor: colors.softTeal, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  countText: { fontSize: 11, fontWeight: '800', color: colors.primaryDark },
  logRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, marginTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  logName: { fontSize: 13, fontWeight: '600', color: colors.ink, flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  line: { fontSize: 13, color: colors.ink, marginTop: 6 },
  bold: { fontWeight: '800' },
  note: { fontSize: 12, color: colors.muted, fontStyle: 'italic', marginTop: 2 },
  muted: { fontSize: 12, color: colors.muted, marginTop: 8 },
  reviewedBox: { marginTop: 10, backgroundColor: colors.softSuccess, padding: 10, borderRadius: 12 },
  reviewedTag: { fontSize: 11, fontWeight: '800', color: '#047857' },
  reviewedText: { fontSize: 13, color: colors.ink, marginTop: 2 },
  input: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.ink,
  },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 14 },
});
