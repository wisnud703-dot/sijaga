import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
import {
  pasienGetNotifications,
  pasienMarkAllNotificationsRead,
  pasienMarkNotificationRead,
} from '../../services/api';
import { colors, useResponsive } from '../../ui/theme';

const TYPE_META = {
  pengingat_obat: { icon: 'clock', bg: colors.softTeal, color: colors.primaryDark, label: 'Pengingat Obat' },
  pengingat_kontrol: { icon: 'calendar', bg: colors.softSky, color: colors.sky, label: 'Jadwal Kontrol' },
  info_puskesmas: { icon: 'info', bg: colors.softWarning, color: colors.warning, label: 'Info Puskesmas' },
};

export default function PasienNotificationScreen() {
  const { contentMaxWidth, padding } = useResponsive();
  const [filter, setFilter] = useState('semua');
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (type = filter) => {
    const res = await pasienGetNotifications({ type });
    setNotifications(res.data.notifications || []);
    setUnreadCount(res.data.unreadCount || 0);
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { load(filter).catch(() => setLoading(false)); }, [filter]));

  const markRead = async (item) => {
    if (item.isRead) return;
    await pasienMarkNotificationRead(item.id);
    load(filter);
  };

  const markAll = async () => {
    await pasienMarkAllNotificationsRead();
    load(filter);
  };

  if (loading) return <LoadingScreen message="Memuat notifikasi..." />;

  return (
    <ScreenBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(filter); setRefreshing(false); }} />}
          contentContainerStyle={[styles.scroll, { padding, maxWidth: contentMaxWidth }]}
        >
          <FadeInView delay={0}>
            <GlassHeader
              tag="NOTIFIKASI"
              title="Pusat Pengingat"
              subtitle={`${unreadCount} notifikasi belum dibaca`}
              right={
                unreadCount > 0 ? (
                  <TouchableOpacity style={styles.readAllBtn} onPress={markAll}>
                    <Text style={styles.readAllText}>Tandai Semua</Text>
                  </TouchableOpacity>
                ) : null
              }
            />
          </FadeInView>

          <ChipSelector
            value={filter}
            onChange={(val) => { setFilter(val); load(val); }}
            options={[
              { value: 'semua', label: 'Semua' },
              { value: 'pengingat_obat', label: 'Minum Obat' },
              { value: 'pengingat_kontrol', label: 'Jadwal Kontrol' },
              { value: 'info_puskesmas', label: 'Info Puskesmas' },
            ]}
          />

          {notifications.length === 0 ? (
            <GlassCard><Text style={styles.empty}>Belum ada notifikasi pada kategori ini.</Text></GlassCard>
          ) : (
            notifications.map((n, idx) => {
              const meta = TYPE_META[n.type] || TYPE_META.info_puskesmas;
              return (
                <FadeInView key={n.id} delay={idx * 40}>
                  <GlassCard onPress={() => markRead(n)} style={!n.isRead && styles.unreadCard}>
                    <View style={styles.row}>
                      <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
                        <Feather name={meta.icon} size={18} color={meta.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.topLine}>
                          <Text style={[styles.typeTag, { color: meta.color }]}>{meta.label}</Text>
                          {!n.isRead && <View style={styles.dot} />}
                        </View>
                        <Text style={styles.title}>{n.title}</Text>
                        <Text style={styles.body}>{n.body}</Text>
                        <Text style={styles.time}>{dayjs(n.createdAt).locale('id').format('D MMM YYYY • HH:mm')}</Text>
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
  readAllBtn: { backgroundColor: colors.softTeal, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  readAllText: { color: colors.primaryDark, fontSize: 12, fontWeight: '700' },
  unreadCard: { borderColor: colors.primary, borderWidth: 1.5 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  iconBox: { width: 40, height: 40, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  topLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  typeTag: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.primary },
  title: { fontSize: 15, fontWeight: '800', color: colors.ink, marginTop: 2 },
  body: { fontSize: 13, color: colors.muted, marginTop: 3, lineHeight: 19 },
  time: { fontSize: 11, color: colors.subtle, marginTop: 6 },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 14 },
});
