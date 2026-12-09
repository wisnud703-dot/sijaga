import React, { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect } from '@react-navigation/native';

import ScreenBackground from '../../components/ScreenBackground';
import { GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import GradientButton from '../../components/GradientButton';
import { adminCreateUser, adminDeleteUser, adminGetUsers, adminUpdateUser } from '../../services/api';
import { colors, useResponsive } from '../../ui/theme';

export default function AdminUsersScreen() {
  const { contentMaxWidth, padding } = useResponsive();
  const [users, setUsers] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await adminGetUsers();
    setUsers(res.data.users || []);
  };

  useFocusEffect(useCallback(() => { load().catch(() => {}); }, []));

  const handleCreate = async () => {
    if (!name.trim() || !email.trim() || !password) {
      return Alert.alert('Lengkapi Data', 'Nama, email, dan kata sandi wajib diisi.');
    }
    setSaving(true);
    try {
      await adminCreateUser({ name, email, password, phone, role: 'admin' });
      setName('');
      setEmail('');
      setPassword('');
      setPhone('');
      await load();
      Alert.alert('Berhasil', 'Akun admin Puskesmas berhasil dibuat.');
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat menambah akun');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (u) => {
    Alert.alert('Hapus Akun Admin', `Hapus akun ${u.name}?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminDeleteUser(u.id);
            load();
          } catch (err) {
            Alert.alert('Gagal', err.message || 'Tidak dapat menghapus akun');
          }
        },
      },
    ]);
  };

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}>
          <GlassHeader tag="AKUN ADMIN" title="Manajemen Admin" subtitle="Kelola petugas Poli TB Puskesmas" />

          <GlassCard>
            <Text style={styles.secTitle}>Tambah Akun Admin Baru</Text>
            <Text style={styles.label}>Nama Petugas / Dokter</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nama lengkap" />
            <Text style={styles.label}>Email</Text>
            <TextInput style={styles.input} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder="petugas@puskesmas.id" />
            <Text style={styles.label}>Kata Sandi</Text>
            <TextInput style={styles.input} secureTextEntry value={password} onChangeText={setPassword} placeholder="Minimal 6 karakter" />
            <Text style={styles.label}>No. Telepon</Text>
            <TextInput style={styles.input} keyboardType="phone-pad" value={phone} onChangeText={setPhone} placeholder="08xxxxxxxxxx" />
            <GradientButton title="Buat Akun Admin" icon="user-plus" loading={saving} onPress={handleCreate} style={{ marginTop: 16 }} />
          </GlassCard>

          {users.map((u) => (
            <GlassCard key={u.id}>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{u.name}</Text>
                  <Text style={styles.sub}>{u.email} • {u.phone || '-'}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.statusPill, !u.isActive && { backgroundColor: colors.softDanger }]}
                  onPress={async () => {
                    await adminUpdateUser(u.id, { isActive: !u.isActive });
                    load();
                  }}
                >
                  <Text style={[styles.statusText, !u.isActive && { color: colors.danger }]}>
                    {u.isActive ? 'Aktif' : 'Nonaktif'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(u)}>
                  <Feather name="trash-2" size={16} color={colors.danger} />
                </TouchableOpacity>
              </View>
            </GlassCard>
          ))}
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 12, paddingBottom: 110 },
  secTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: 4 },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginTop: 10, marginBottom: 5 },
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 15, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  statusPill: { backgroundColor: colors.softSuccess, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  statusText: { fontSize: 11, fontWeight: '700', color: '#047857' },
  delBtn: { padding: 8, borderRadius: 10, backgroundColor: colors.softDanger },
});
