import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import 'dayjs/locale/id';

import ScreenBackground from '../../components/ScreenBackground';
import { FadeInView, GlassCard } from '../../components/GlassCard';
import GlassHeader from '../../components/GlassHeader';
import ChipSelector from '../../components/ChipSelector';
import LoadingScreen from '../../components/LoadingScreen';
import { pasienGetControlSchedules } from '../../services/api';
import { colors, CONTROL_STATUS_STYLE, useResponsive } from '../../ui/theme';

export default function PasienControlScreen() {
  const { contentMaxWidth, padding } = useResponsive();
  const [tab, setTab] = useState('mendatang');
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const res = await pasienGetControlSchedules();
    setSchedules(res.data.schedules || []);
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { load().catch(() => setLoading(false)); }, []));

  if (loading) return <LoadingScreen message="Memuat jadwal kontrol Puskesmas..." />;

  const upcoming = schedules.filter((s) => ['terjadwal', 'terlambat'].includes(s.status));
  const history = schedules.filter((s) => ['hadir', 'dibatalkan'].includes(s.status));
  const list = tab === 'mendatang' ? upcoming : history;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0}>
            <GlassHeader
              tag="JADWAL KONTROL"
              title="Kunjungan Puskesmas"
              subtitle="Pantau jadwal kontrol & riwayat kunjungan Anda"
            />
          </FadeInView>

          <ChipSelector
            value={tab}
            onChange={setTab}
            options={[
              { value: 'mendatang', label: `Jadwal Kunjungan (${upcoming.length})` },
              { value: 'riwayat', label: `Riwayat Kunjungan (${history.length})` },
            ]}
          />

          {list.length === 0 ? (
            <GlassCard>
              <Text style={styles.empty}>
                {tab === 'mendatang' ? 'Belum ada jadwal kunjungan mendatang.' : 'Belum ada riwayat kunjungan tercatat.'}
              </Text>
            </GlassCard>
          ) : (
            list.map((item, idx) => {
              const st = CONTROL_STATUS_STYLE[item.status] || CONTROL_STATUS_STYLE.terjadwal;
              return (
                <FadeInView key={item.id} delay={idx * 60}>
                  <GlassCard>
                    <View style={styles.topRow}>
                      <View style={styles.dateBox}>
                        <Feather name="calendar" size={15} color={colors.sky} />
                        <Text style={styles.dateText}>
                          {dayjs(item.scheduledDate).locale('id').format('dddd, D MMMM YYYY')}
                        </Text>
                      </View>
                      <View style={[styles.badge, { backgroundColor: st.bg }]}>
                        <Text style={[styles.badgeText, { color: st.text }]}>{st.label}</Text>
                      </View>
                    </View>
                    <Text style={styles.purpose}>{item.purpose}</Text>
                    <Text style={styles.meta}>Lokasi: {item.location} • Jam {item.scheduledTime?.slice(0, 5)}</Text>
                    {!!item.notes && <Text style={styles.note}>Catatan: {item.notes}</Text>}
                    {!!item.resultNotes && (
                      <View style={styles.resultBox}>
                        <Text style={styles.resultTag}>Hasil Kunjungan</Text>
                        <Text style={styles.resultText}>{item.resultNotes}</Text>
                      </View>
                    )}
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
  scroll: { width: '100%', alignSelf: 'center', gap: 14, paddingBottom: 110 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  dateBox: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  dateText: { fontSize: 13, fontWeight: '800', color: colors.sky },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  purpose: { fontSize: 16, fontWeight: '800', color: colors.ink, marginTop: 8 },
  meta: { fontSize: 13, color: colors.muted, marginTop: 3 },
  note: { fontSize: 12, color: colors.subtle, marginTop: 6, fontStyle: 'italic' },
  resultBox: { marginTop: 10, backgroundColor: colors.softSuccess, padding: 10, borderRadius: 12 },
  resultTag: { fontSize: 11, fontWeight: '800', color: '#047857' },
  resultText: { fontSize: 13, color: colors.ink, marginTop: 2 },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 14 },
});
