import React, { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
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
  adminCreateControlSchedule,
  adminDeleteControlSchedule,
  adminGetControlSchedules,
  adminGetPatients,
  adminUpdateControlSchedule,
} from '../../services/api';
import { colors, CONTROL_STATUS_STYLE, useResponsive } from '../../ui/theme';

export default function AdminControlScheduleScreen() {
  const { contentMaxWidth, padding } = useResponsive();
  const [schedules, setSchedules] = useState([]);
  const [patients, setPatients] = useState([]);
  const [filter, setFilter] = useState('semua');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [scheduledDate, setScheduledDate] = useState(dayjs().add(7, 'day').format('YYYY-MM-DD'));
  const [scheduledTime, setScheduledTime] = useState('08:30');
  const [location, setLocation] = useState('Poli TB Puskesmas');
  const [purpose, setPurpose] = useState('Kontrol rutin & pengambilan OAT');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async (st = filter) => {
    const [sRes, pRes] = await Promise.all([adminGetControlSchedules({ status: st }), adminGetPatients()]);
    setSchedules(sRes.data.schedules || []);
    const pList = pRes.data.patients || [];
    setPatients(pList);
    if (!selectedPatientId && pList[0]?.id) setSelectedPatientId(pList[0].id);
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { load(filter).catch(() => setLoading(false)); }, [filter]));

  const handleCreate = async () => {
    if (!selectedPatientId || !scheduledDate) {
      return Alert.alert('Lengkapi Data', 'Pilih pasien dan tanggal kontrol.');
    }
    setSaving(true);
    try {
      await adminCreateControlSchedule({
        patientId: selectedPatientId,
        scheduledDate,
        scheduledTime: scheduledTime.length === 5 ? `${scheduledTime}:00` : scheduledTime,
        location,
        purpose,
        notes,
      });
      setNotes('');
      await load(filter);
      Alert.alert('Berhasil', 'Jadwal kontrol ditambahkan & pengingat dikirim ke pasien.');
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat menambah jadwal kontrol');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkStatus = async (item, status) => {
    try {
      await adminUpdateControlSchedule(item.id, { status });
      await load(filter);
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat memperbarui status');
    }
  };

  const handleDelete = (id) => {
    Alert.alert('Hapus Jadwal', 'Hapus jadwal kontrol ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          await adminDeleteControlSchedule(id);
          load(filter);
        },
      },
    ]);
  };

  if (loading) return <LoadingScreen message="Memuat jadwal kontrol pasien..." />;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(filter); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0}>
            <GlassHeader
              tag="JADWAL KONTROL"
              title="Kontrol Pasien TB"
              subtitle="Buat jadwal kunjungan & pantau kehadiran pasien"
            />
          </FadeInView>

          <GlassCard>
            <Text style={styles.secTitle}>Buat Jadwal Kontrol Baru</Text>
            <Text style={styles.label}>Pilih Pasien TB</Text>
            <ChipSelector
              value={selectedPatientId}
              onChange={setSelectedPatientId}
              options={patients.map((p) => ({ value: p.id, label: p.name }))}
            />
            <Text style={styles.label}>Tanggal Kontrol (YYYY-MM-DD)</Text>
            <TextInput style={styles.input} value={scheduledDate} onChangeText={setScheduledDate} />
            <Text style={styles.label}>Jam Kontrol (HH:MM)</Text>
            <TextInput style={styles.input} value={scheduledTime} onChangeText={setScheduledTime} />
            <Text style={styles.label}>Lokasi Poli / Puskesmas</Text>
            <TextInput style={styles.input} value={location} onChangeText={setLocation} />
            <Text style={styles.label}>Keperluan Kontrol</Text>
            <TextInput style={styles.input} value={purpose} onChangeText={setPurpose} />
            <Text style={styles.label}>Catatan untuk Pasien</Text>
            <TextInput style={styles.input} value={notes} onChangeText={setNotes} placeholder="Bawa kartu kontrol & sisa obat" />
            <GradientButton title="Simpan & Kirim Pengingat" icon="calendar" loading={saving} onPress={handleCreate} style={{ marginTop: 16 }} />
          </GlassCard>

          <ChipSelector
            value={filter}
            onChange={(val) => { setFilter(val); load(val); }}
            options={[
              { value: 'semua', label: 'Semua' },
              { value: 'terjadwal', label: 'Terjadwal' },
              { value: 'hadir', label: 'Hadir' },
              { value: 'terlambat', label: 'Terlambat' },
            ]}
          />

          {schedules.length === 0 ? (
            <GlassCard><Text style={styles.empty}>Belum ada jadwal kontrol pada kategori ini.</Text></GlassCard>
          ) : (
            schedules.map((item) => {
              const st = CONTROL_STATUS_STYLE[item.status] || CONTROL_STATUS_STYLE.terjadwal;
              return (
                <GlassCard key={item.id}>
                  <View style={styles.topRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{item.patient?.name}</Text>
                      <Text style={styles.dateText}>
                        {dayjs(item.scheduledDate).locale('id').format('dddd, D MMM YYYY')} • {item.scheduledTime?.slice(0, 5)}
                      </Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: st.bg }]}>
                      <Text style={[styles.badgeText, { color: st.text }]}>{st.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.sub}>{item.location} — {item.purpose}</Text>
                  {!!item.notes && <Text style={styles.note}>Catatan: {item.notes}</Text>}

                  <View style={styles.actionRow}>
                    {item.status !== 'hadir' && (
                      <TouchableOpacity style={styles.hadirBtn} onPress={() => handleMarkStatus(item, 'hadir')}>
                        <Feather name="check" size={14} color="#047857" />
                        <Text style={styles.hadirText}>Tandai Hadir</Text>
                      </TouchableOpacity>
                    )}
                    {item.status === 'terjadwal' && (
                      <TouchableOpacity style={styles.lateBtn} onPress={() => handleMarkStatus(item, 'terlambat')}>
                        <Text style={styles.lateText}>Tandai Terlambat</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(item.id)}>
                      <Feather name="trash-2" size={14} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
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
  scroll: { width: '100%', alignSelf: 'center', gap: 12, paddingBottom: 110 },
  secTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: 4 },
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
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, fontWeight: '800', color: colors.ink },
  dateText: { fontSize: 12, fontWeight: '700', color: colors.sky, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  sub: { fontSize: 13, color: colors.muted, marginTop: 6 },
  note: { fontSize: 12, color: colors.subtle, fontStyle: 'italic', marginTop: 3 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  hadirBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.softSuccess, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  hadirText: { fontSize: 12, fontWeight: '700', color: '#047857' },
  lateBtn: { backgroundColor: colors.softWarning, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  lateText: { fontSize: 12, fontWeight: '700', color: '#B45309' },
  delBtn: { marginLeft: 'auto', padding: 8, borderRadius: 10, backgroundColor: colors.softDanger },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 14 },
});
