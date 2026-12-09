import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GradientButton from '../../components/GradientButton';
import GlassHeader from '../../components/GlassHeader';
import { useAuth } from '../../context/AuthContext';
import {
  adminGetPuskesmas,
  adminUpdatePuskesmas,
  changePasswordApi,
  updateProfileApi,
} from '../../services/api';
import { colors, useResponsive } from '../../ui/theme';

export default function SettingsScreen({ navigation }) {
  const { user, logout, refreshUser } = useAuth();
  const { contentMaxWidth, padding } = useResponsive();
  const isAdmin = user?.role !== 'pasien';

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.profile?.address || '');
  const [emergencyContactName, setEmergencyContactName] = useState(user?.profile?.emergencyContactName || '');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(user?.profile?.emergencyContactPhone || '');

  const [pkm, setPkm] = useState({
    name: '',
    code: '',
    address: '',
    phone: '',
    email: '',
    operatingHours: '',
    picName: '',
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      adminGetPuskesmas()
        .then((res) => {
          if (res.data.puskesmas) setPkm((prev) => ({ ...prev, ...res.data.puskesmas }));
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      if (isAdmin) {
        await adminUpdatePuskesmas(pkm);
        Alert.alert('Berhasil', 'Data profil Puskesmas berhasil diperbarui.');
      } else {
        await updateProfileApi({ name, phone, address, emergencyContactName, emergencyContactPhone });
        await refreshUser();
        Alert.alert('Berhasil', 'Profil Anda berhasil diperbarui.');
      }
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat menyimpan perubahan.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      return Alert.alert('Lengkapi Data', 'Kata sandi lama dan baru wajib diisi.');
    }
    if (newPassword !== confirmPassword) {
      return Alert.alert('Tidak Cocok', 'Konfirmasi kata sandi baru tidak sama.');
    }
    setSavingPwd(true);
    try {
      await changePasswordApi({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Berhasil', 'Kata sandi berhasil diperbarui.');
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Tidak dapat mengubah kata sandi.');
    } finally {
      setSavingPwd(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Keluar Aplikasi', 'Anda yakin ingin logout dari TB Care?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}>
          <FadeInView delay={0}>
            <GlassHeader
              tag="PENGATURAN"
              title={isAdmin ? 'Pengaturan Puskesmas' : 'Pengaturan Akun'}
              subtitle={isAdmin ? 'Profil Puskesmas, akun admin & keamanan' : 'Ubah profil, kata sandi & sesi login'}
            />
          </FadeInView>

          {isAdmin ? (
            <>
              <FadeInView delay={70}>
                <GlassCard>
                  <Text style={styles.sectionTitle}>Data Profil Puskesmas</Text>
                  <Text style={styles.label}>Nama Puskesmas</Text>
                  <TextInput style={styles.input} value={pkm.name} onChangeText={(v) => setPkm({ ...pkm, name: v })} placeholder="Nama Puskesmas" />
                  <Text style={styles.label}>Kode Faskes</Text>
                  <TextInput style={styles.input} value={pkm.code || ''} onChangeText={(v) => setPkm({ ...pkm, code: v })} placeholder="PKM-001" />
                  <Text style={styles.label}>Alamat</Text>
                  <TextInput style={[styles.input, { minHeight: 70 }]} multiline value={pkm.address || ''} onChangeText={(v) => setPkm({ ...pkm, address: v })} placeholder="Alamat lengkap Puskesmas" />
                  <Text style={styles.label}>No. Telepon</Text>
                  <TextInput style={styles.input} value={pkm.phone || ''} onChangeText={(v) => setPkm({ ...pkm, phone: v })} placeholder="(0365) xxxxx" />
                  <Text style={styles.label}>Jam Operasional</Text>
                  <TextInput style={styles.input} value={pkm.operatingHours || ''} onChangeText={(v) => setPkm({ ...pkm, operatingHours: v })} placeholder="Senin - Sabtu, 07:30 - 14:00" />
                  <Text style={styles.label}>Penanggung Jawab Program TB</Text>
                  <TextInput style={styles.input} value={pkm.picName || ''} onChangeText={(v) => setPkm({ ...pkm, picName: v })} placeholder="Nama dokter/petugas" />
                  <GradientButton title="Simpan Profil Puskesmas" icon="save" loading={savingProfile} onPress={handleSaveProfile} style={{ marginTop: 16 }} />
                </GlassCard>
              </FadeInView>

              <FadeInView delay={140}>
                <GlassCard onPress={() => navigation.navigate('AdminUsers')}>
                  <View style={styles.actionRow}>
                    <View style={[styles.iconBox, { backgroundColor: colors.softSky }]}>
                      <Feather name="shield" size={20} color={colors.sky} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowTitle}>Manajemen Akun Admin</Text>
                      <Text style={styles.rowSub}>Tambah, aktifkan/nonaktifkan, atau hapus akun admin</Text>
                    </View>
                    <Feather name="chevron-right" size={20} color={colors.subtle} />
                  </View>
                </GlassCard>
              </FadeInView>
            </>
          ) : (
            <FadeInView delay={70}>
              <GlassCard>
                <Text style={styles.sectionTitle}>Ubah Profil Saya</Text>
                <Text style={styles.label}>Nama Lengkap</Text>
                <TextInput style={styles.input} value={name} onChangeText={setName} />
                <Text style={styles.label}>No. Telepon / WhatsApp</Text>
                <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                <Text style={styles.label}>Alamat Tempat Tinggal</Text>
                <TextInput style={[styles.input, { minHeight: 70 }]} multiline value={address} onChangeText={setAddress} />
                <Text style={styles.label}>Kontak Darurat (Nama)</Text>
                <TextInput style={styles.input} value={emergencyContactName} onChangeText={setEmergencyContactName} />
                <Text style={styles.label}>Kontak Darurat (No. HP)</Text>
                <TextInput style={styles.input} value={emergencyContactPhone} onChangeText={setEmergencyContactPhone} keyboardType="phone-pad" />
                <GradientButton title="Simpan Perubahan Profil" icon="check" loading={savingProfile} onPress={handleSaveProfile} style={{ marginTop: 16 }} />
              </GlassCard>
            </FadeInView>
          )}

          <FadeInView delay={200}>
            <GlassCard>
              <Text style={styles.sectionTitle}>Ubah Kata Sandi</Text>
              <Text style={styles.label}>Kata Sandi Lama</Text>
              <TextInput style={styles.input} secureTextEntry value={currentPassword} onChangeText={setCurrentPassword} placeholder="Masukkan kata sandi saat ini" />
              <Text style={styles.label}>Kata Sandi Baru</Text>
              <TextInput style={styles.input} secureTextEntry value={newPassword} onChangeText={setNewPassword} placeholder="Minimal 6 karakter" />
              <Text style={styles.label}>Konfirmasi Kata Sandi Baru</Text>
              <TextInput style={styles.input} secureTextEntry value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Ulangi kata sandi baru" />
              <GradientButton title="Perbarui Kata Sandi" icon="lock" variant="indigo" loading={savingPwd} onPress={handleChangePassword} style={{ marginTop: 16 }} />
            </GlassCard>
          </FadeInView>

          <FadeInView delay={260}>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Feather name="log-out" size={18} color={colors.danger} />
              <Text style={styles.logoutText}>Logout dari Aplikasi</Text>
            </TouchableOpacity>
          </FadeInView>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: 6 },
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
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 42, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  rowTitle: { fontSize: 15, fontWeight: '700', color: colors.ink },
  rowSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
    backgroundColor: colors.softDanger,
    borderWidth: 1,
    borderColor: 'rgba(220,38,38,0.2)',
  },
  logoutText: { color: colors.danger, fontSize: 15, fontWeight: '800' },
});
