import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import GradientButton from '../../components/GradientButton';
import ChipSelector from '../../components/ChipSelector';
import LoadingScreen from '../../components/LoadingScreen';
import {
  adminAddMedication,
  adminGetMedicationsByPatient,
  adminGetPatients,
  adminToggleMedication,
  adminUpdateScheduleTime,
  adminUpdateTreatment,
} from '../../services/api';
import { colors, useResponsive } from '../../ui/theme';

export default function AdminTreatmentScreen({ route }) {
  const { contentMaxWidth, padding } = useResponsive();
  const [patients, setPatients] = useState([]);
  const [selectedId, setSelectedId] = useState(route?.params?.patientId || '');
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [treatmentForm, setTreatmentForm] = useState({
    diagnosis: 'TB Paru Terkonfirmasi Bakteriologis',
    tbCategory: 'Kategori 1 (2RHZE / 4R3H3)',
    treatmentPhase: 'fase_intensif',
    treatmentStatus: 'dalam_pengobatan',
    treatmentStartDate: dayjs().format('YYYY-MM-DD'),
    treatmentDurationDays: '180',
    treatmentNotes: '',
  });

  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequencyPerDay, setFrequencyPerDay] = useState('1');
  const [durationDays, setDurationDays] = useState('56');
  const [instructions, setInstructions] = useState('Diminum pagi hari sebelum makan');
  const [customTimes, setCustomTimes] = useState(['07:00']);
  const [savingTreatment, setSavingTreatment] = useState(false);
  const [savingMed, setSavingMed] = useState(false);

  const loadPatientData = async (pid) => {
    if (!pid) return;
    const [pRes, mRes] = await Promise.all([adminGetPatients(), adminGetMedicationsByPatient(pid)]);
    const list = pRes.data.patients || [];
    setPatients(list);
    setMedications(mRes.data.medications || []);
    const current = list.find((item) => item.id === pid);
    if (current?.profile) {
      const pr = current.profile;
      setTreatmentForm({
        diagnosis: pr.diagnosis || 'TB Paru',
        tbCategory: pr.tbCategory || 'Kategori 1',
        treatmentPhase: pr.treatmentPhase || 'fase_intensif',
        treatmentStatus: pr.treatmentStatus || 'dalam_pengobatan',
        treatmentStartDate: pr.treatmentStartDate || dayjs().format('YYYY-MM-DD'),
        treatmentDurationDays: String(pr.treatmentDurationDays || 180),
        treatmentNotes: pr.treatmentNotes || '',
      });
    }
  };

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const res = await adminGetPatients();
        const list = res.data.patients || [];
        setPatients(list);
        const targetId = route?.params?.patientId || selectedId || list[0]?.id || '';
        if (targetId) {
          setSelectedId(targetId);
          await loadPatientData(targetId);
        }
        setLoading(false);
      })().catch(() => setLoading(false));
    }, [route?.params?.patientId])
  );

  const handleSelectPatient = async (pid) => {
    setSelectedId(pid);
    await loadPatientData(pid);
  };

  const handleSaveTreatment = async () => {
    if (!selectedId) return;
    setSavingTreatment(true);
    try {
      await adminUpdateTreatment(selectedId, treatmentForm);
      Alert.alert('Tersimpan', 'Data diagnosis & fase pengobatan TB berhasil diperbarui.');
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat memperbarui pengobatan');
    } finally {
      setSavingTreatment(false);
    }
  };

  const handleAddMedication = async () => {
    if (!selectedId || !medName.trim()) {
      return Alert.alert('Lengkapi Data', 'Pilih pasien dan isi nama obat terlebih dahulu.');
    }
    setSavingMed(true);
    try {
      await adminAddMedication({
        patientId: selectedId,
        name: medName.trim(),
        dosage,
        frequencyPerDay: customTimes.length,
        durationDays: Number(durationDays) || 30,
        instructions,
        customTimes: customTimes.filter(Boolean),
      });
      setMedName('');
      setDosage('');
      await loadPatientData(selectedId);
      Alert.alert('Berhasil', 'Obat & jadwal minum otomatis ditambahkan ke pasien.');
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat menambah obat');
    } finally {
      setSavingMed(false);
    }
  };

  const handleEditScheduleTime = (schedule) => {
    Alert.prompt
      ? Alert.prompt('Ubah Jam Minum', 'Masukkan jam baru format HH:MM (contoh 07:30)', [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Simpan',
            onPress: async (val) => {
              if (!val) return;
              await adminUpdateScheduleTime(schedule.id, { time: val.length === 5 ? `${val}:00` : val });
              loadPatientData(selectedId);
            },
          },
        ], 'plain-text', schedule.time.slice(0, 5))
      : Alert.alert('Ubah Jam Minum', 'Gunakan form tambah jadwal atau perbarui waktu pada server.');
  };

  if (loading) return <LoadingScreen message="Memuat manajemen pengobatan TB..." />;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}>
          <FadeInView delay={0}>
            <GlassHeader
              tag="MANAJEMEN PENGOBATAN"
              title="Pengobatan & Obat TB"
              subtitle="Atur diagnosis, fase pengobatan & jadwal minum obat"
            />
          </FadeInView>

          <GlassCard>
            <Text style={styles.secTitle}>Pilih Pasien TB</Text>
            {patients.length === 0 ? (
              <Text style={styles.muted}>Belum ada data pasien TB.</Text>
            ) : (
              <ChipSelector
                value={selectedId}
                onChange={handleSelectPatient}
                options={patients.map((p) => ({ value: p.id, label: p.name }))}
              />
            )}
          </GlassCard>

          {!!selectedId && (
            <>
              <GlassCard>
                <Text style={styles.secTitle}>1. Diagnosis, Fase & Lama Pengobatan</Text>
                <Text style={styles.label}>Diagnosis TB</Text>
                <TextInput style={styles.input} value={treatmentForm.diagnosis} onChangeText={(v) => setTreatmentForm({ ...treatmentForm, diagnosis: v })} />
                <Text style={styles.label}>Kategori TB</Text>
                <TextInput style={styles.input} value={treatmentForm.tbCategory} onChangeText={(v) => setTreatmentForm({ ...treatmentForm, tbCategory: v })} />
                <Text style={styles.label}>Fase Pengobatan</Text>
                <ChipSelector
                  value={treatmentForm.treatmentPhase}
                  onChange={(v) => setTreatmentForm({ ...treatmentForm, treatmentPhase: v })}
                  options={[
                    { value: 'fase_intensif', label: 'Fase Intensif' },
                    { value: 'fase_lanjutan', label: 'Fase Lanjutan' },
                    { value: 'selesai', label: 'Selesai' },
                  ]}
                />
                <Text style={styles.label}>Status Pengobatan</Text>
                <ChipSelector
                  value={treatmentForm.treatmentStatus}
                  onChange={(v) => setTreatmentForm({ ...treatmentForm, treatmentStatus: v })}
                  options={[
                    { value: 'dalam_pengobatan', label: 'Dalam Pengobatan' },
                    { value: 'sembuh', label: 'Sembuh' },
                    { value: 'pengobatan_lengkap', label: 'Lengkap' },
                    { value: 'putus_berobat', label: 'Putus Berobat' },
                  ]}
                />
                <Text style={styles.label}>Tanggal Mulai (YYYY-MM-DD)</Text>
                <TextInput style={styles.input} value={treatmentForm.treatmentStartDate} onChangeText={(v) => setTreatmentForm({ ...treatmentForm, treatmentStartDate: v })} />
                <Text style={styles.label}>Lama Pengobatan (Hari)</Text>
                <TextInput style={styles.input} keyboardType="number-pad" value={treatmentForm.treatmentDurationDays} onChangeText={(v) => setTreatmentForm({ ...treatmentForm, treatmentDurationDays: v })} />
                <Text style={styles.label}>Catatan Pengobatan</Text>
                <TextInput style={[styles.input, { minHeight: 64 }]} multiline value={treatmentForm.treatmentNotes} onChangeText={(v) => setTreatmentForm({ ...treatmentForm, treatmentNotes: v })} />
                <GradientButton title="Simpan Data Pengobatan" icon="save" loading={savingTreatment} onPress={handleSaveTreatment} style={{ marginTop: 16 }} />
              </GlassCard>

              <GlassCard>
                <Text style={styles.secTitle}>2. Tambah Obat & Jadwal Minum</Text>
                <Text style={styles.label}>Nama Obat TB *</Text>
                <TextInput style={styles.input} value={medName} onChangeText={setMedName} placeholder="Contoh: OAT KDT 4FDC (RHZE)" />
                <Text style={styles.label}>Dosis</Text>
                <TextInput style={styles.input} value={dosage} onChangeText={setDosage} placeholder="Contoh: 4 Tablet / 1 Kapsul" />
                <Text style={styles.label}>Durasi Pemberian (Hari)</Text>
                <TextInput style={styles.input} keyboardType="number-pad" value={durationDays} onChangeText={setDurationDays} />
                <Text style={styles.label}>Aturan Minum</Text>
                <TextInput style={styles.input} value={instructions} onChangeText={setInstructions} />

                <Text style={styles.label}>Jam Minum Obat (Format HH:MM)</Text>
                {customTimes.map((t, idx) => (
                  <View key={idx} style={styles.timeRow}>
                    <TextInput
                      style={[styles.input, { flex: 1 }]}
                      value={t}
                      onChangeText={(val) => {
                        const copy = [...customTimes];
                        copy[idx] = val;
                        setCustomTimes(copy);
                      }}
                      placeholder="07:00"
                    />
                    {customTimes.length > 1 && (
                      <TouchableOpacity
                        style={styles.removeTime}
                        onPress={() => setCustomTimes(customTimes.filter((_, i) => i !== idx))}
                      >
                        <Feather name="trash" size={16} color={colors.danger} />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
                <TouchableOpacity style={styles.addTimeBtn} onPress={() => setCustomTimes([...customTimes, '19:00'])}>
                  <Feather name="plus" size={15} color={colors.primaryDark} />
                  <Text style={styles.addTimeText}>Tambah Jam Minum</Text>
                </TouchableOpacity>

                <GradientButton title="Tambahkan Obat & Buat Pengingat" icon="plus-circle" variant="indigo" loading={savingMed} onPress={handleAddMedication} style={{ marginTop: 16 }} />
              </GlassCard>

              <GlassCard>
                <Text style={styles.secTitle}>3. Daftar Obat Terdaftar ({medications.length})</Text>
                {medications.length === 0 ? (
                  <Text style={styles.muted}>Belum ada obat yang ditambahkan untuk pasien ini.</Text>
                ) : (
                  medications.map((m) => (
                    <View key={m.id} style={styles.medItem}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.medTitle}>{m.name} {m.dosage ? `• ${m.dosage}` : ''}</Text>
                        <Text style={styles.muted}>
                          Jam: {(m.schedules || []).map((s) => s.time.slice(0, 5)).join(', ')} • {m.durationDays} hari
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={[styles.togglePill, !m.isActive && { backgroundColor: colors.softDanger }]}
                        onPress={async () => {
                          await adminToggleMedication(m.id);
                          loadPatientData(selectedId);
                        }}
                      >
                        <Text style={[styles.toggleText, !m.isActive && { color: colors.danger }]}>
                          {m.isActive ? 'Aktif' : 'Nonaktif'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </GlassCard>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  secTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: 8 },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginTop: 11, marginBottom: 5 },
  input: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.ink,
  },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  removeTime: { padding: 10, borderRadius: 10, backgroundColor: colors.softDanger },
  addTimeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  addTimeText: { fontSize: 13, fontWeight: '700', color: colors.primaryDark },
  medItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  medTitle: { fontSize: 14, fontWeight: '800', color: colors.ink },
  muted: { fontSize: 12, color: colors.muted, marginTop: 2 },
  togglePill: { backgroundColor: colors.softSuccess, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  toggleText: { fontSize: 11, fontWeight: '700', color: '#047857' },
});
