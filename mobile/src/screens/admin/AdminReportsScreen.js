import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import GradientButton from '../../components/GradientButton';
import LoadingScreen from '../../components/LoadingScreen';
import { adminGetReports } from '../../services/api';
import { colors, PHASE_LABELS, TREATMENT_STATUS_LABELS, useResponsive } from '../../ui/theme';

export default function AdminReportsScreen() {
  const { contentMaxWidth, padding } = useResponsive();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const res = await adminGetReports();
    setData(res.data);
  };

  useFocusEffect(useCallback(() => { load().catch(() => {}); }, []));

  const handleExport = async () => {
    if (!data) return;
    const header = 'Nama,No_RM,Diagnosis,Fase,Status,Kepatuhan_%,BB_Awal_kg,BB_Terkini_kg,Delta_BB_kg,Kontrol_Hadir,Kontrol_Terlambat';
    const lines = data.patients.map((p) =>
      [
        `"${p.name}"`,
        `"${p.medicalRecordNumber}"`,
        `"${p.diagnosis}"`,
        `"${PHASE_LABELS[p.phase] || p.phase}"`,
        `"${TREATMENT_STATUS_LABELS[p.status]?.label || p.status}"`,
        p.adherenceRate,
        p.initialWeight ?? '-',
        p.latestWeight ?? '-',
        p.weightDelta ?? '-',
        p.attendedControls,
        p.lateControls,
      ].join(',')
    );
    const csv = [header, ...lines].join('
');
    await Share.share({
      title: `Laporan_TB_Care_${dayjs().format('YYYY-MM-DD')}.csv`,
      message: csv,
    });
  };

  if (!data) return <LoadingScreen message="Menyusun laporan pengobatan TB..." />;

  const { summary, patients } = data;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0}>
            <GlassHeader
              tag="LAPORAN PUSKESMAS"
              title="Laporan & Export Data"
              subtitle="Kepatuhan obat, perkembangan BB & rekap pengobatan"
            />
          </FadeInView>

          <GlassCard>
            <View style={styles.sumGrid}>
              <View style={styles.sumBox}>
                <Text style={[styles.sumVal, { color: colors.primaryDark }]}>{summary.avgAdherence}%</Text>
                <Text style={styles.sumLbl}>Rata-rata Kepatuhan</Text>
              </View>
              <View style={styles.sumBox}>
                <Text style={[styles.sumVal, { color: colors.sky }]}>{summary.activeCount}</Text>
                <Text style={styles.sumLbl}>Aktif Berobat</Text>
              </View>
              <View style={styles.sumBox}>
                <Text style={[styles.sumVal, { color: colors.success }]}>{summary.completedCount}</Text>
                <Text style={styles.sumLbl}>Sembuh / Lengkap</Text>
              </View>
            </View>
            <GradientButton title="Export & Bagikan Laporan (CSV)" icon="share-2" onPress={handleExport} style={{ marginTop: 14 }} />
          </GlassCard>

          {patients.map((p, idx) => {
            const st = TREATMENT_STATUS_LABELS[p.status] || TREATMENT_STATUS_LABELS.dalam_pengobatan;
            return (
              <FadeInView key={p.id} delay={idx * 40}>
                <GlassCard>
                  <View style={styles.topRow}>
                    <Text style={styles.name}>{p.name}</Text>
                    <View style={[styles.badge, { backgroundColor: st.bg }]}>
                      <Text style={[styles.badgeText, { color: st.text }]}>{st.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.sub}>{p.diagnosis} • {PHASE_LABELS[p.phase]}</Text>
                  <View style={styles.metrics}>
                    <Text style={styles.metric}>Kepatuhan: <Text style={styles.bold}>{p.adherenceRate}%</Text> ({p.takenCount}/{p.totalLogs})</Text>
                    <Text style={styles.metric}>
                      BB: <Text style={styles.bold}>{p.initialWeight ?? '-'} → {p.latestWeight ?? '-'} kg</Text>
                      {p.weightDelta != null ? ` (${p.weightDelta >= 0 ? '+' : ''}${p.weightDelta} kg)` : ''}
                    </Text>
                    <Text style={styles.metric}>Progres Hari: {p.elapsedDays}/{p.durationDays} hari ({p.progressPercent}%)</Text>
                  </View>
                </GlassCard>
              </FadeInView>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 12, paddingBottom: 110 },
  sumGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  sumBox: { alignItems: 'center' },
  sumVal: { fontSize: 22, fontWeight: '800' },
  sumLbl: { fontSize: 11, color: colors.muted, marginTop: 2 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, fontWeight: '800', color: colors.ink, flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  sub: { fontSize: 12, color: colors.muted, marginTop: 3 },
  metrics: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border, gap: 3 },
  metric: { fontSize: 13, color: colors.ink },
  bold: { fontWeight: '800' },
});
