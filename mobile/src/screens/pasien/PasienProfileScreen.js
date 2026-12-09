import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import 'dayjs/locale/id';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import LoadingScreen from '../../components/LoadingScreen';
import { pasienGetProfile } from '../../services/api';
import { colors, gradients, PHASE_LABELS, TREATMENT_STATUS_LABELS, useResponsive } from '../../ui/theme';

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '-'}</Text>
    </View>
  );
}

export default function PasienProfileScreen() {
  const { contentMaxWidth, padding } = useResponsive();
  const [data, setData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const res = await pasienGetProfile();
    setData(res.data);
  };

  useFocusEffect(useCallback(() => { load().catch(() => {}); }, []));

  if (!data) return <LoadingScreen message="Memuat profil & data pengobatan..." />;

  const { user, medications, puskesmas } = data;
  const p = user?.profile || {};
  const statusInfo = TREATMENT_STATUS_LABELS[p.treatmentStatus] || TREATMENT_STATUS_LABELS.dalam_pengobatan;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0}>
            <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase()}</Text>
              </View>
              <Text style={styles.name}>{user?.name}</Text>
              <Text style={styles.email}>{user?.email}</Text>
              <View style={styles.pill}>
                <Text style={styles.pillText}>{statusInfo.label}</Text>
              </View>
            </LinearGradient>
          </FadeInView>

          <FadeInView delay={80}>
            <GlassCard>
              <Text style={styles.sectionTitle}>Data Identitas Pasien</Text>
              <InfoRow label="NIK" value={p.nik} />
              <InfoRow label="No. Rekam Medis" value={p.medicalRecordNumber} />
              <InfoRow label="Jenis Kelamin" value={p.gender === 'L' ? 'Laki-laki' : p.gender === 'P' ? 'Perempuan' : '-'} />
              <InfoRow label="Tanggal Lahir" value={p.birthDate ? dayjs(p.birthDate).locale('id').format('D MMMM YYYY') : '-'} />
              <InfoRow label="Golongan Darah" value={p.bloodType} />
              <InfoRow label="No. Telepon" value={user?.phone} />
              <InfoRow label="Alamat" value={p.address} />
              <InfoRow label="Alergi Obat" value={p.allergies} />
              <InfoRow label="Kontak Darurat" value={p.emergencyContactName ? `${p.emergencyContactName} (${p.emergencyContactPhone || '-'})` : '-'} />
            </GlassCard>
          </FadeInView>

          <FadeInView delay={150}>
            <GlassCard>
              <Text style={styles.sectionTitle}>Informasi Pengobatan TB</Text>
              <InfoRow label="Diagnosis" value={p.diagnosis} />
              <InfoRow label="Kategori TB" value={p.tbCategory} />
              <InfoRow label="Fase Pengobatan" value={PHASE_LABELS[p.treatmentPhase]} />
              <InfoRow label="Status Pengobatan" value={statusInfo.label} />
              <InfoRow label="Tanggal Mulai" value={p.treatmentStartDate ? dayjs(p.treatmentStartDate).locale('id').format('D MMM YYYY') : '-'} />
              <InfoRow label="Perkiraan Selesai" value={p.treatmentEndDate ? dayjs(p.treatmentEndDate).locale('id').format('D MMM YYYY') : '-'} />
              <InfoRow label="Lama Pengobatan" value={p.treatmentDurationDays ? `${p.treatmentDurationDays} hari` : '-'} />
              <InfoRow label="Berat Badan Awal / Kini" value={`${p.initialWeight ?? '-'} kg / ${p.latestWeight ?? '-'} kg`} />
              <InfoRow label="Catatan Pengobatan" value={p.treatmentNotes} />
            </GlassCard>
          </FadeInView>

          <FadeInView delay={220}>
            <GlassCard>
              <Text style={styles.sectionTitle}>Obat Aktif Saat Ini</Text>
              {medications.length === 0 ? (
                <Text style={styles.muted}>Belum ada obat aktif tercatat.</Text>
              ) : (
                medications.map((m) => (
                  <View key={m.id} style={styles.medRow}>
                    <Text style={styles.medTitle}>{m.name} {m.dosage ? `(${m.dosage})` : ''}</Text>
                    <Text style={styles.medSub}>
                      Jadwal: {m.schedules?.map((s) => s.time.slice(0, 5)).join(', ') || '-'} • Durasi {m.durationDays} hari
                    </Text>
                  </View>
                ))
              )}
            </GlassCard>
          </FadeInView>

          {!!puskesmas && (
            <FadeInView delay={270}>
              <GlassCard>
                <Text style={styles.sectionTitle}>Faskes Penanggung Jawab</Text>
                <InfoRow label="Puskesmas" value={puskesmas.name} />
                <InfoRow label="Alamat" value={puskesmas.address} />
                <InfoRow label="Telepon" value={puskesmas.phone} />
                <InfoRow label="Jam Layanan" value={puskesmas.operatingHours} />
              </GlassCard>
            </FadeInView>
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  banner: { borderRadius: 24, padding: 22, alignItems: 'center', elevation: 5 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: { fontSize: 30, fontWeight: '800', color: '#FFFFFF' },
  name: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  email: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  pill: { marginTop: 10, backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 99 },
  pillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: 10 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  infoLabel: { fontSize: 13, color: colors.muted, flex: 1 },
  infoValue: { fontSize: 13, fontWeight: '700', color: colors.ink, flex: 1.3, textAlign: 'right' },
  medRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  medTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  medSub: { fontSize: 12, color: colors.primaryDark, marginTop: 2 },
  muted: { fontSize: 13, color: colors.muted },
});
