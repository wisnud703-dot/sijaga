import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Feather from '@expo/vector-icons/Feather';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GradientButton from '../../components/GradientButton';
import { useAuth } from '../../context/AuthContext';
import { colors, gradients, useResponsive } from '../../ui/theme';

export default function LoginScreen() {
  const { isCompact, isTablet, padding } = useResponsive();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return;
    if (!email.trim() || !password) {
      Alert.alert('Lengkapi Data', 'Alamat email dan kata sandi wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      Alert.alert('Gagal Masuk', err.message || 'Periksa kembali email dan kata sandi Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.page, { padding }]}>
            <View style={[styles.wrap, isTablet && styles.wrapTablet]}>
              <FadeInView delay={0}>
                <LinearGradient
                  colors={gradients.hero}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.hero, isCompact && { padding: 18 }]}
                >
                  <View style={styles.logoPill}>
                    <Feather name="activity" size={24} color="#FFFFFF" />
                  </View>
                  <Text style={styles.brand}>TB Care</Text>
                  <Text style={styles.tagline}>
                    Sistem Pemantauan Pengobatan Tuberkulosis untuk Pasien TB & Admin Puskesmas
                  </Text>
                </LinearGradient>
              </FadeInView>

              <FadeInView delay={120}>
                <GlassCard style={styles.card}>
                  <Text style={styles.formTitle}>Masuk ke Akun</Text>
                  <Text style={styles.formSub}>Gunakan akun yang terdaftar dari Puskesmas Anda.</Text>

                  <Text style={styles.label}>Alamat Email</Text>
                  <View style={styles.inputRow}>
                    <Feather name="mail" size={18} color={colors.subtle} />
                    <TextInput
                      style={styles.input}
                      placeholder="nama@email.com"
                      placeholderTextColor={colors.subtle}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      value={email}
                      onChangeText={setEmail}
                    />
                  </View>

                  <Text style={styles.label}>Kata Sandi</Text>
                  <View style={styles.inputRow}>
                    <Feather name="lock" size={18} color={colors.subtle} />
                    <TextInput
                      style={styles.input}
                      placeholder="Masukkan kata sandi"
                      placeholderTextColor={colors.subtle}
                      secureTextEntry={!visible}
                      value={password}
                      onChangeText={setPassword}
                      onSubmitEditing={handleLogin}
                    />
                    <TouchableOpacity onPress={() => setVisible(!visible)} style={styles.eyeBtn}>
                      <Feather name={visible ? 'eye-off' : 'eye'} size={18} color={colors.primary} />
                    </TouchableOpacity>
                  </View>

                  <GradientButton
                    title="Masuk Sekarang"
                    icon="arrow-right"
                    loading={loading}
                    onPress={handleLogin}
                    style={{ marginTop: 22 }}
                  />

                  <Text style={styles.hint}>
                    Belum memiliki akun? Hubungi petugas Poli TB Puskesmas setempat untuk pendaftaran.
                  </Text>
                </GlassCard>
              </FadeInView>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center' },
  wrap: { width: '100%', maxWidth: 460, alignSelf: 'center', gap: 16 },
  wrapTablet: { maxWidth: 520 },
  hero: { borderRadius: 26, padding: 24, alignItems: 'flex-start', elevation: 6 },
  logoPill: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  brand: { fontSize: 30, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.6 },
  tagline: { fontSize: 13, color: 'rgba(255,255,255,0.9)', lineHeight: 20, marginTop: 6 },
  card: { borderRadius: 24 },
  formTitle: { fontSize: 22, fontWeight: '800', color: colors.ink },
  formSub: { fontSize: 13, color: colors.muted, marginTop: 4, marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '700', color: colors.ink, marginTop: 14, marginBottom: 6 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 50,
  },
  input: { flex: 1, fontSize: 15, color: colors.ink, paddingVertical: 12 },
  eyeBtn: { padding: 6 },
  hint: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 18, lineHeight: 18 },
});
