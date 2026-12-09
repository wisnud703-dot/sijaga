import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect } from '@react-navigation/native';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import ChipSelector from '../../components/ChipSelector';
import LoadingScreen from '../../components/LoadingScreen';
import { adminGetPatients } from '../../services/api';
import { colors, PHASE_LABELS, TREATMENT_STATUS_LABELS, useResponsive } from '../../ui/theme';

export default function AdminPatientListScreen({ navigation }) {
  const { contentMaxWidth, padding } = useResponsive();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('semua');
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (q = search, st = statusFilter) => {
    const res = await adminGetPatients({ search: q, status: st });
    setPatients(res.data.patients || []);
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { load(search, statusFilter).catch(() => setLoading(false)); }, []));

  if (loading) return <LoadingScreen message="Memuat daftar pasien TB..." />;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0}>
            <GlassHeader
              tag="MANAJEMEN PASIEN"
              title="Data Pasien TB"
              subtitle={`${patients.length} pasien terdaftar`}
              right={
                <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AdminPatientForm')}>
                  <Feather name="user-plus" size={18} color="#FFFFFF" />
                  <Text style={styles.addBtnText}>Tambah</Text>
                </TouchableOpacity>
              }
            />
          </FadeInView>

          <View style={styles.searchBar}>
            <Feather name="search" size={17} color={colors.subtle} />
            <TextInput
              style={styles.searchInput}
              placeholder="Cari nama, email, atau no. HP pasien..."
              placeholderTextColor={colors.subtle}
              value={search}
              onChangeText={(v) => { setSearch(v); load(v, statusFilter); }}
            />
            {!!search && (
              <TouchableOpacity onPress={() => { setSearch(''); load('', statusFilter); }}>
                <Feather name="x" size={17} color={colors.subtle} />
              </TouchableOpacity>
            )}
          </View>

          <ChipSelector
            value={statusFilter}
            onChange={(val) => { setStatusFilter(val); load(search, val); }}
            options={[
              { value: 'semua', label: 'Semua' },
              { value: 'dalam_pengobatan', label: 'Dalam Pengobatan' },
              { value: 'sembuh', label: 'Sembuh' },
              { value: 'pengobatan_lengkap', label: 'Lengkap' },
              { value: 'putus_berobat', label: 'Putus Berobat' },
            ]}
          />

          {patients.length === 0 ? (
            <GlassCard><Text style={styles.empty}>Tidak ada pasien yang sesuai pencarian.</Text></GlassCard>
          ) : (
            patients.map((item, idx) => {
              const p = item.profile || {};
              const st = TREATMENT_STATUS_LABELS[p.treatmentStatus] || TREATMENT_STATUS_LABELS.dalam_pengobatan;
              return (
                <FadeInView key={item.id} delay={idx * 45}>
                  <GlassCard onPress={() => navigation.navigate('AdminPatientDetail', { patientId: item.id })}>
                    <View style={styles.row}>
                      <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{item.name?.charAt(0)?.toUpperCase()}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.name}>{item.name}</Text>
                        <Text style={styles.meta}>
                          {p.diagnosis || 'TB Paru'} • {PHASE_LABELS[p.treatmentPhase] || 'Fase Intensif'}
                        </Text>
                        <Text style={styles.sub}>
                          No. RM: {p.medicalRecordNumber || '-'} • Telp: {item.phone || '-'}
                        </Text>
                      </View>
                      <View style={[styles.badge, { backgroundColor: st.bg }]}>
                        <Text style={[styles.badgeText, { color: st.text }]}>{st.label}</Text>
                      </View>
                    </View>
                  </GlassCard>
                </FadeInView>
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  addBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 46,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: colors.softTeal,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '800', color: colors.primaryDark },
  name: { fontSize: 16, fontWeight: '800', color: colors.ink },
  meta: { fontSize: 12, fontWeight: '700', color: colors.primaryDark, marginTop: 2 },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  badge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 10, fontWeight: '700' },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 16 },
});
