import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import 'dayjs/locale/id';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import GradientButton from '../../components/GradientButton';
import ChipSelector from '../../components/ChipSelector';
import LoadingScreen from '../../components/LoadingScreen';
import { pasienCreateHealthReport, pasienGetHealthReports } from '../../services/api';
import { colors, SEVERITY_STYLE, useResponsive } from '../../ui/theme';

const SYMPTOM_OPTIONS = [
  'Tidak ada keluhan',
  'Batuk',
  'Sesak napas',
  'Demam',
  'Keringat malam',
  'Nafsu makan turun',
  'Lemas',
];

const SIDE_EFFECT_OPTIONS = [
  'Tidak ada efek samping',
  'Mual / muntah',
  'Urin kemerahan',
  'Nyeri sendi',
  'Gatal / ruam kulit',
  'Kesemutan',
  'Pusing',
  'Mata / kulit kuning',
];

const SEVERITY_OPTIONS = [
  { value: 'tidak_ada', label: 'Tidak Ada' },
  { value: 'ringan', label: 'Ringan' },
  { value: 'sedang', label: 'Sedang' },
  { value: 'berat', label: 'Berat' },
];

export default function PasienHealthScreen() {
  const { contentMaxWidth, padding } = useResponsive();
  const [reports, setReports] = useState([]);
  const [weightSummary, setWeightSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [symptoms, setSymptoms] = useState([]);
  const [symptomNotes, setSymptomNotes] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [sideEffects, setSideEffects] = useState([]);
  const [sideEffectSeverity, setSideEffectSeverity] = useState('tidak_ada');
  const [sideEffectNotes, setSideEffectNotes] = useState('');

  const load = async () => {
    const res = await pasienGetHealthReports();
    setReports(res.data.reports || []);
    setWeightSummary(res.data.weightSummary || {});
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { load().catch(() => setLoading(false)); }, []));

  const handleSubmit = async () => {
    if (symptoms.length === 0 && !weightKg && sideEffects.length === 0 && !symptomNotes && !sideEffectNotes) {
      return Alert.alert('Lengkapi Laporan', 'Isi minimal satu data keluhan, berat badan, atau efek samping.');
    }
    setSubmitting(true);
    try {
      await pasienCreateHealthReport({
        symptoms,
        symptomNotes,
        weightKg: weightKg ? Number(weightKg.replace(',', '.')) : null,
        sideEffects,
        sideEffectSeverity,
        sideEffectNotes,
      });
      setSymptoms([]);
      setSymptomNotes('');
      setWeightKg('');
      setSideEffects([]);
      setSideEffectSeverity('tidak_ada');
      setSideEffectNotes('');
      await load();
      Alert.alert('Terkirim', 'Laporan kesehatan berhasil dikirim ke petugas Puskesmas.');
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat mengirim laporan');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingScreen message="Memuat monitoring kesehatan..." />;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0}>
            <GlassHeader
              tag="MONITORING KESEHATAN"
              title="Kondisi Harian"
              subtitle="Laporkan keluhan, berat badan & efek samping obat"
            />
          </FadeInView>

          <FadeInView delay={60}>
            <GlassCard>
              <View style={styles.weightRow}>
                <View style={styles.wBox}>
                  <Text style={styles.wLbl}>Berat Awal</Text>
                  <Text style={styles.wVal}>{weightSummary.initialWeight ?? '-'} kg</Text>
                </View>
                <View style={styles.wBox}>
                  <Text style={styles.wLbl}>Berat Terakhir</Text>
                  <Text style={[styles.wVal, { color: colors.primaryDark }]}>{weightSummary.latestWeight ?? '-'} kg</Text>
                </View>
              </View>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={120}>
            <GlassCard>
              <Text style={styles.sectionTitle}>1. Input Keluhan / Gejala</Text>
              <ChipSelector multiple options={SYMPTOM_OPTIONS} value={symptoms} onChange={setSymptoms} />
              <TextInput
                style={[styles.input, { marginTop: 10 }]}
                placeholder="Catatan tambahan keluhan (opsional)..."
                placeholderTextColor={colors.subtle}
                value={symptomNotes}
                onChangeText={setSymptomNotes}
              />

              <Text style={[styles.sectionTitle, { marginTop: 18 }]}>2. Input Berat Badan (kg)</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: 55.5"
                placeholderTextColor={colors.subtle}
                keyboardType="decimal-pad"
                value={weightKg}
                onChangeText={setWeightKg}
              />

              <Text style={[styles.sectionTitle, { marginTop: 18 }]}>3. Laporan Efek Samping Obat</Text>
              <ChipSelector multiple options={SIDE_EFFECT_OPTIONS} value={sideEffects} onChange={setSideEffects} />
              <Text style={styles.subLabel}>Tingkat Keparahan Efek Samping</Text>
              <ChipSelector options={SEVERITY_OPTIONS} value={sideEffectSeverity} onChange={setSideEffectSeverity} />
              <TextInput
                style={[styles.input, { marginTop: 10, minHeight: 70 }]}
                multiline
                placeholder="Jelaskan detail efek samping jika ada..."
                placeholderTextColor={colors.subtle}
                value={sideEffectNotes}
                onChangeText={setSideEffectNotes}
              />

              <GradientButton
                title="Kirim Laporan Kesehatan"
                icon="send"
                loading={submitting}
                onPress={handleSubmit}
                style={{ marginTop: 18 }}
              />
            </GlassCard>
          </FadeInView>

          <Text style={styles.historyHeader}>Riwayat Laporan Kesehatan</Text>
          {reports.length === 0 ? (
            <GlassCard><Text style={styles.empty}>Belum ada laporan kesehatan.</Text></GlassCard>
          ) : (
            reports.map((r) => {
              const sev = SEVERITY_STYLE[r.sideEffectSeverity] || SEVERITY_STYLE.tidak_ada;
              return (
                <GlassCard key={r.id}>
                  <View style={styles.repTop}>
                    <Text style={styles.repDate}>{dayjs(r.reportDate).locale('id').format('D MMMM YYYY')}</Text>
                    <View style={[styles.badge, { backgroundColor: sev.bg }]}>
                      <Text style={[styles.badgeText, { color: sev.text }]}>Efek: {sev.label}</Text>
                    </View>
                  </View>
                  {r.weightKg != null && <Text style={styles.repLine}>Berat badan: <Text style={styles.bold}>{r.weightKg} kg</Text></Text>}
                  {r.symptoms?.length > 0 && <Text style={styles.repLine}>Gejala: {r.symptoms.join(', ')}</Text>}
                  {!!r.symptomNotes && <Text style={styles.repNote}>{r.symptomNotes}</Text>}
                  {r.sideEffects?.length > 0 && <Text style={styles.repLine}>Efek samping: {r.sideEffects.join(', ')}</Text>}
                  {!!r.sideEffectNotes && <Text style={styles.repNote}>{r.sideEffectNotes}</Text>}
                  {!!r.adminResponse && (
                    <View style={styles.replyBox}>
                      <Text style={styles.replyTag}>Tanggapan Puskesmas</Text>
                      <Text style={styles.replyText}>{r.adminResponse}</Text>
                    </View>
                  )}
                </GlassCard>
              );
            })
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  weightRow: { flexDirection: 'row', justifyContent: 'space-around' },
  wBox: { alignItems: 'center' },
  wLbl: { fontSize: 12, color: colors.muted },
  wVal: { fontSize: 22, fontWeight: '800', color: colors.ink, marginTop: 2 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: colors.ink, marginBottom: 10 },
  subLabel: { fontSize: 12, fontWeight: '700', color: colors.muted, marginTop: 12, marginBottom: 6 },
  input: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.ink,
  },
  historyHeader: { fontSize: 16, fontWeight: '800', color: colors.ink, marginTop: 4 },
  repTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  repDate: { fontSize: 14, fontWeight: '800', color: colors.ink },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  repLine: { fontSize: 13, color: colors.ink, marginTop: 3 },
  repNote: { fontSize: 12, color: colors.muted, fontStyle: 'italic', marginTop: 2 },
  bold: { fontWeight: '800' },
  replyBox: { marginTop: 10, backgroundColor: colors.softTeal, borderRadius: 12, padding: 10 },
  replyTag: { fontSize: 11, fontWeight: '800', color: colors.primaryDark },
  replyText: { fontSize: 13, color: colors.ink, marginTop: 2 },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 12 },
});
