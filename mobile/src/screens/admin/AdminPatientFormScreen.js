import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import dayjs from 'dayjs';

import ScreenBackground from '../../components/ScreenBackground';
import { GlassCard } from '../../components/GlassCard';
import GradientButton from '../../components/GradientButton';
import ChipSelector from '../../components/ChipSelector';
import { adminCreatePatient, adminGetPatientDetail, adminUpdatePatient } from '../../services/api';
import { colors, useResponsive } from '../../ui/theme';

export default function AdminPatientFormScreen({ route, navigation }) {
  const patientId = route?.params?.patientId;
  const isEdit = !!patientId;
  const { contentMaxWidth, padding } = useResponsive();

  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    nik: '',
    medicalRecordNumber: '',
    birthDate: '',
    gender: 'L',
    address: '',
    bloodType: '',
    allergies: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    diagnosis: 'TB Paru Terkonfirmasi Bakteriologis',
    tbCategory: 'Kategori 1 (2RHZE / 4R3H3)',
    treatmentPhase: 'fase_intensif',
    treatmentStatus: 'dalam_pengobatan',
    treatmentStartDate: dayjs().format('YYYY-MM-DD'),
    treatmentDurationDays: '180',
    initialWeight: '',
    treatmentNotes: '',
  });

  const setField = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  useEffect(() => {
    if (isEdit) {
      navigation.setOptions({ title: 'Edit Data Pasien TB' });
      adminGetPatientDetail(patientId)
        .then((res) => {
          const pt = res.data.patient;
          const p = pt.profile || {};
          setForm((prev) => ({
            ...prev,
            name: pt.name || '',
            email: pt.email || '',
            phone: pt.phone || '',
            nik: p.nik || '',
            medicalRecordNumber: p.medicalRecordNumber || '',
            birthDate: p.birthDate || '',
            gender: p.gender || 'L',
            address: p.address || '',
            bloodType: p.bloodType || '',
            allergies: p.allergies || '',
            emergencyContactName: p.emergencyContactName || '',
            emergencyContactPhone: p.emergencyContactPhone || '',
            diagnosis: p.diagnosis || '',
            tbCategory: p.tbCategory || '',
            treatmentPhase: p.treatmentPhase || 'fase_intensif',
            treatmentStatus: p.treatmentStatus || 'dalam_pengobatan',
            treatmentStartDate: p.treatmentStartDate || dayjs().format('YYYY-MM-DD'),
            treatmentDurationDays: String(p.treatmentDurationDays || 180),
            initialWeight: p.initialWeight != null ? String(p.initialWeight) : '',
            treatmentNotes: p.treatmentNotes || '',
          }));
        })
        .catch(() => {});
    }
  }, [patientId]);

  const handleSubmit = async () => {
    if (!form.name.trim() || (!isEdit && !form.email.trim())) {
      return Alert.alert('Lengkapi Data', 'Nama dan email pasien wajib diisi.');
    }
    setSaving(true);
    try {
      if (isEdit) {
        await adminUpdatePatient(patientId, form);
        Alert.alert('Berhasil', 'Data pasien berhasil diperbarui.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      } else {
        await adminCreatePatient(form);
        Alert.alert('Berhasil', 'Pasien TB baru berhasil ditambahkan.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      }
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat menyimpan data pasien');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}>
          <GlassCard>
            <Text style={styles.section}>Akun & Identitas Pasien</Text>
            <Text style={styles.label}>Nama Lengkap *</Text>
            <TextInput style={styles.input} value={form.name} onChangeText={(v) => setField('name', v)} placeholder="Nama lengkap pasien" />

            {!isEdit && (
              <>
                <Text style={styles.label}>Email Login Pasien *</Text>
                <TextInput style={styles.input} autoCapitalize="none" keyboardType="email-address" value={form.email} onChangeText={(v) => setField('email', v)} placeholder="pasien@email.com" />
                <Text style={styles.label}>Kata Sandi Awal (default: pasien123)</Text>
                <TextInput style={styles.input} value={form.password} onChangeText={(v) => setField('password', v)} placeholder="Kosongkan untuk default pasien123" />
              </>
            )}

            <Text style={styles.label}>No. Telepon / WhatsApp</Text>
            <TextInput style={styles.input} keyboardType="phone-pad" value={form.phone} onChangeText={(v) => setField('phone', v)} placeholder="08xxxxxxxxxx" />

            <Text style={styles.label}>NIK</Text>
            <TextInput style={styles.input} keyboardType="number-pad" value={form.nik} onChangeText={(v) => setField('nik', v)} placeholder="16 digit NIK" />

            <Text style={styles.label}>No. Rekam Medis</Text>
            <TextInput style={styles.input} value={form.medicalRecordNumber} onChangeText={(v) => setField('medicalRecordNumber', v)} placeholder="RM-TB-2026-xxx" />

            <Text style={styles.label}>Jenis Kelamin</Text>
            <ChipSelector options={[{ value: 'L', label: 'Laki-laki' }, { value: 'P', label: 'Perempuan' }]} value={form.gender} onChange={(v) => setField('gender', v)} />

            <Text style={styles.label}>Tanggal Lahir (YYYY-MM-DD)</Text>
            <TextInput style={styles.input} value={form.birthDate} onChangeText={(v) => setField('birthDate', v)} placeholder="1990-05-20" />

            <Text style={styles.label}>Alamat Lengkap</Text>
            <TextInput style={[styles.input, { minHeight: 68 }]} multiline value={form.address} onChangeText={(v) => setField('address', v)} placeholder="Alamat tempat tinggal" />

            <Text style={styles.label}>Golongan Darah</Text>
            <TextInput style={styles.input} value={form.bloodType} onChangeText={(v) => setField('bloodType', v)} placeholder="A / B / AB / O" />

            <Text style={styles.label}>Riwayat Alergi</Text>
            <TextInput style={styles.input} value={form.allergies} onChangeText={(v) => setField('allergies', v)} placeholder="Tidak ada / sebutkan" />

            <Text style={styles.label}>Kontak Darurat (Nama)</Text>
            <TextInput style={styles.input} value={form.emergencyContactName} onChangeText={(v) => setField('emergencyContactName', v)} placeholder="Nama keluarga" />

            <Text style={styles.label}>Kontak Darurat (No. HP)</Text>
            <TextInput style={styles.input} keyboardType="phone-pad" value={form.emergencyContactPhone} onChangeText={(v) => setField('emergencyContactPhone', v)} placeholder="08xxxxxxxxxx" />
          </GlassCard>

          <GlassCard>
            <Text style={styles.section}>Data Pengobatan Tuberkulosis</Text>
            <Text style={styles.label}>Diagnosis TB</Text>
            <TextInput style={styles.input} value={form.diagnosis} onChangeText={(v) => setField('diagnosis', v)} />

            <Text style={styles.label}>Kategori TB / Regimen</Text>
            <TextInput style={styles.input} value={form.tbCategory} onChangeText={(v) => setField('tbCategory', v)} />

            <Text style={styles.label}>Fase Pengobatan</Text>
            <ChipSelector
              value={form.treatmentPhase}
              onChange={(v) => setField('treatmentPhase', v)}
              options={[
                { value: 'fase_intensif', label: 'Fase Intensif' },
                { value: 'fase_lanjutan', label: 'Fase Lanjutan' },
                { value: 'selesai', label: 'Selesai' },
              ]}
            />

            <Text style={styles.label}>Status Pengobatan</Text>
            <ChipSelector
              value={form.treatmentStatus}
              onChange={(v) => setField('treatmentStatus', v)}
              options={[
                { value: 'dalam_pengobatan', label: 'Dalam Pengobatan' },
                { value: 'sembuh', label: 'Sembuh' },
                { value: 'pengobatan_lengkap', label: 'Lengkap' },
                { value: 'putus_berobat', label: 'Putus Berobat' },
              ]}
            />

            <Text style={styles.label}>Tanggal Mulai Pengobatan (YYYY-MM-DD)</Text>
            <TextInput style={styles.input} value={form.treatmentStartDate} onChangeText={(v) => setField('treatmentStartDate', v)} />

            <Text style={styles.label}>Lama Pengobatan (Hari)</Text>
            <TextInput style={styles.input} keyboardType="number-pad" value={form.treatmentDurationDays} onChangeText={(v) => setField('treatmentDurationDays', v)} />

            <Text style={styles.label}>Berat Badan Awal (kg)</Text>
            <TextInput style={styles.input} keyboardType="decimal-pad" value={form.initialWeight} onChangeText={(v) => setField('initialWeight', v)} placeholder="54.5" />

            <Text style={styles.label}>Catatan Pengobatan</Text>
            <TextInput style={[styles.input, { minHeight: 70 }]} multiline value={form.treatmentNotes} onChangeText={(v) => setField('treatmentNotes', v)} placeholder="Instruksi khusus OAT..." />

            <GradientButton title={isEdit ? 'Simpan Perubahan Pasien' : 'Simpan Pasien TB'} icon="check" loading={saving} onPress={handleSubmit} style={{ marginTop: 18 }} />
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  section: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: 4 },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginTop: 12, marginBottom: 5 },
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
});
