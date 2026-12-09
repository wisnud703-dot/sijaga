import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenBackground from '../../components/ScreenBackground';
import { GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import ChipSelector from '../../components/ChipSelector';
import GradientButton from '../../components/GradientButton';
import { adminBroadcastNotification, adminGetPatients } from '../../services/api';
import { colors, useResponsive } from '../../ui/theme';

export default function AdminBroadcastScreen() {
  const { contentMaxWidth, padding } = useResponsive();
  const [patients, setPatients] = useState([]);
  const [target, setTarget] = useState('semua');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    adminGetPatients().then((res) => setPatients(res.data.patients || [])).catch(() => {});
  }, []);

  const handleSend = async () => {
    if (!title.trim() || !body.trim()) {
      return Alert.alert('Lengkapi Pesan', 'Judul dan isi informasi wajib diisi.');
    }
    setSending(true);
    try {
      const res = await adminBroadcastNotification({
        title: title.trim(),
        body: body.trim(),
        patientId: target === 'semua' ? null : target,
      });
      setTitle('');
      setBody('');
      Alert.alert('Terkirim', res.data.message || 'Notifikasi berhasil dikirim ke pasien.');
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat mengirim notifikasi');
    } finally {
      setSending(false);
    }
  };

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}>
          <GlassHeader
            tag="NOTIFIKASI PUSKESMAS"
            title="Kirim Informasi Pasien"
            subtitle="Kirim edukasi, pengumuman jadwal poli, atau pengingat khusus"
          />

          <GlassCard>
            <Text style={styles.label}>Tujuan Penerima</Text>
            <ChipSelector
              value={target}
              onChange={setTarget}
              options={[
                { value: 'semua', label: 'Semua Pasien TB Aktif' },
                ...patients.map((p) => ({ value: p.id, label: p.name })),
              ]}
            />

            <Text style={styles.label}>Judul Informasi</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: Jadwal Pengambilan Obat TB Bulan Ini"
              placeholderTextColor={colors.subtle}
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Isi Pesan / Pengumuman</Text>
            <TextInput
              style={[styles.input, { minHeight: 110, textAlignVertical: 'top' }]}
              multiline
              placeholder="Tulis informasi dari Puskesmas untuk pasien..."
              placeholderTextColor={colors.subtle}
              value={body}
              onChangeText={setBody}
            />

            <GradientButton title="Kirim Notifikasi Sekarang" icon="send" loading={sending} onPress={handleSend} style={{ marginTop: 18 }} />
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginTop: 14, marginBottom: 6 },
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
