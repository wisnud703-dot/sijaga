import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import 'dayjs/locale/id';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GradientButton from '../../components/GradientButton';
import LoadingScreen from '../../components/LoadingScreen';
import { adminDeletePatient, adminGetPatientDetail } from '../../services/api';
import { colors, PHASE_LABELS, SEVERITY_STYLE, TREATMENT_STATUS_LABELS, useResponsive } from '../../ui/theme';

export default function AdminPatientDetailScreen({ route, navigation }) {
  const { patientId } = route.params;
  const { contentMaxWidth, padding } = useResponsive();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const res = await adminGetPatientDetail(patientId);
    setData(res.data);
  };

  useFocusEffect(useCallback(() => { load().catch(() => {}); }, [patientId]));

  const handleDelete = () => {
    Alert.alert('Hapus Pasien TB', 'Seluruh data pasien, jadwal obat, dan riwayatnya akan dihapus permanen. Lanjutkan?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminDeletePatient(patientId);
            navigation.goBack();
          } catch (err) {
            Alert.alert('Gagal', err.message || 'Tidak dapat menghapus pasien');
          }
        },
      },
    ]);
  };

  if (!data) return <LoadingScreen message="Memuat detail pasien TB..." />;

  const { patient, medications, adherenceSummary, healthReports, controlSchedules } = data;
  const p = patient.profile || {};
  const st = TREATMENT_STATUS_LABELS[p.treatmentStatus] || TREATMENT_STATUS_LABELS.dalam_pengobatan;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0}>
            <GlassCard>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{patient.name}</Text>
                  <Text style={styles.sub}>{patient.email} • {patient.phone || '-'}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: st.bg }]}>
                  <Text style={[styles.badgeText, { color: st.text }]}>{st.label}</Text>
                </View>
              </View>

              <View style={styles.metaGrid}>
                <Text style={styles.metaLine}>NIK: {p.nik || '-'} • No. RM: {p.medicalRecordNumber || '-'}</Text>
                <Text style={styles.metaLine}>Diagnosis: {p.diagnosis || 'TB Paru'}</Text>
                <Text style={styles.metaLine}>Kategori: {p.tbCategory || '-'} • {PHASE_LABELS[p.treatmentPhase]}</Text>
                <Text style={styles.metaLine}>Berat Badan: Awal {p.initialWeight ?? '-'} kg → Terkini {p.latestWeight ?? '-'} kg</Text>
                <Text style={styles.metaLine}>Kepatuhan Minum Obat: {adherenceSummary.adherenceRate}% ({adherenceSummary.diminum}/{adherenceSummary.total})</Text>
              </View>

              <View style={styles.btnRow}>
                <GradientButton
                  title="Edit Pasien"
                  icon="edit-2"
                  compact
                  style={{ flex: 1 }}
                  onPress={() => navigation.navigate('AdminPatientForm', { patientId })}
                />
                <GradientButton
                  title="Atur Obat & Pengobatan"
                  icon="plus-circle"
                  variant="indigo"
                  compact
                  style={{ flex: 1.2 }}
                  onPress={() => navigation.navigate('Pengobatan', { patientId })}
                />
              </View>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={80}>
            <GlassCard>
              <Text style={styles.secTitle}>Regimen Obat Pasien ({medications.length})</Text>
              {medications.length === 0 ? (
                <Text style={styles.empty}>Belum ada resep obat untuk pasien ini.</Text>
              ) : (
                medications.map((m) => (
                  <View key={m.id} style={styles.itemRow}>
                    <Text style={styles.itemTitle}>{m.name} {m.dosage ? `(${m.dosage})` : ''}</Text>
                    <Text style={styles.itemSub}>
                      Jam: {(m.schedules || []).map((s) => s.time.slice(0, 5)).join(', ')} • {m.durationDays} hari ({m.isActive ? 'Aktif' : 'Nonaktif'})
                    </Text>
                  </View>
                ))
              )}
            </GlassCard>
          </FadeInView>

          <FadeInView delay={140}>
            <GlassCard>
              <Text style={styles.secTitle}>Riwayat Laporan Kesehatan Terbaru</Text>
              {healthReports.length === 0 ? (
                <Text style={styles.empty}>Belum ada laporan kesehatan.</Text>
              ) : (
                healthReports.slice(0, 5).map((r) => {
                  const sev = SEVERITY_STYLE[r.sideEffectSeverity] || SEVERITY_STYLE.tidak_ada;
                  return (
                    <View key={r.id} style={styles.itemRow}>
                      <View style={styles.topRow}>
                        <Text style={styles.itemTitle}>{dayjs(r.reportDate).locale('id').format('D MMM YYYY')}</Text>
                        <Text style={[styles.badgeText, { color: sev.text }]}>Efek: {sev.label}</Text>
                      </View>
                      {r.weightKg != null && <Text style={styles.itemSub}>BB: {r.weightKg} kg</Text>}
                      {r.symptoms?.length > 0 && <Text style={styles.itemSub}>Gejala: {r.symptoms.join(', ')}</Text>}
                    </View>
                  );
                })
              )}
            </GlassCard>
          </FadeInView>

          <FadeInView delay={200}>
            <GlassCard>
              <Text style={styles.secTitle}>Jadwal Kontrol Pasien</Text>
              {controlSchedules.length === 0 ? (
                <Text style={styles.empty}>Belum ada jadwal kontrol.</Text>
              ) : (
                controlSchedules.slice(0, 5).map((c) => (
                  <View key={c.id} style={styles.itemRow}>
                    <Text style={styles.itemTitle}>{dayjs(c.scheduledDate).locale('id').format('D MMM YYYY')} • {c.scheduledTime?.slice(0, 5)}</Text>
                    <Text style={styles.itemSub}>{c.location} — {c.purpose} ({c.status})</Text>
                  </View>
                ))
              )}
            </GlassCard>
          </FadeInView>

          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Feather name="trash-2" size={17} color={colors.danger} />
            <Text style={styles.deleteText}>Hapus Data Pasien Ini</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { fontSize: 20, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  metaGrid: { marginTop: 12, gap: 4, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border },
  metaLine: { fontSize: 13, color: colors.ink },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  secTitle: { fontSize: 15, fontWeight: '800', color: colors.ink, marginBottom: 6 },
  itemRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  itemTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  itemSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  empty: { fontSize: 13, color: colors.muted, paddingVertical: 8 },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.softDanger,
  },
  deleteText: { color: colors.danger, fontWeight: '800', fontSize: 14 },
});
