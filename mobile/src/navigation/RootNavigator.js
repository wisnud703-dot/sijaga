import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useAuth } from '../context/AuthContext';
import LoadingScreen from '../components/LoadingScreen';
import { stackOptions, tabOptions } from '../ui/navigation';

import LoginScreen from '../screens/auth/LoginScreen';
import SettingsScreen from '../screens/auth/SettingsScreen';

import PasienDashboardScreen from '../screens/pasien/PasienDashboardScreen';
import PasienMedicationScreen from '../screens/pasien/PasienMedicationScreen';
import PasienHealthScreen from '../screens/pasien/PasienHealthScreen';
import PasienControlScreen from '../screens/pasien/PasienControlScreen';
import PasienMenuScreen from '../screens/pasien/PasienMenuScreen';
import PasienProfileScreen from '../screens/pasien/PasienProfileScreen';
import PasienNotificationScreen from '../screens/pasien/PasienNotificationScreen';

import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminPatientListScreen from '../screens/admin/AdminPatientListScreen';
import AdminPatientDetailScreen from '../screens/admin/AdminPatientDetailScreen';
import AdminPatientFormScreen from '../screens/admin/AdminPatientFormScreen';
import AdminTreatmentScreen from '../screens/admin/AdminTreatmentScreen';
import AdminMonitoringScreen from '../screens/admin/AdminMonitoringScreen';
import AdminMenuScreen from '../screens/admin/AdminMenuScreen';
import AdminControlScheduleScreen from '../screens/admin/AdminControlScheduleScreen';
import AdminReportsScreen from '../screens/admin/AdminReportsScreen';
import AdminBroadcastScreen from '../screens/admin/AdminBroadcastScreen';
import AdminUsersScreen from '../screens/admin/AdminUsersScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function PasienMenuStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="PasienMenuHome" component={PasienMenuScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ProfilSaya" component={PasienProfileScreen} options={{ title: 'Profil Saya' }} />
      <Stack.Screen name="Notifikasi" component={PasienNotificationScreen} options={{ title: 'Notifikasi' }} />
      <Stack.Screen name="Pengaturan" component={SettingsScreen} options={{ title: 'Pengaturan' }} />
    </Stack.Navigator>
  );
}

function PasienTabs() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Dashboard" component={PasienDashboardScreen} />
      <Tab.Screen name="Obat" component={PasienMedicationScreen} options={{ title: 'Minum Obat' }} />
      <Tab.Screen name="Kesehatan" component={PasienHealthScreen} options={{ title: 'Kesehatan' }} />
      <Tab.Screen name="Kontrol" component={PasienControlScreen} options={{ title: 'Kontrol' }} />
      <Tab.Screen name="Menu" component={PasienMenuStack} />
    </Tab.Navigator>
  );
}

function AdminPatientsStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="AdminPatientList" component={AdminPatientListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AdminPatientDetail" component={AdminPatientDetailScreen} options={{ title: 'Detail Pasien TB' }} />
      <Stack.Screen name="AdminPatientForm" component={AdminPatientFormScreen} options={{ title: 'Tambah Pasien TB' }} />
    </Stack.Navigator>
  );
}

function AdminMenuStack() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="AdminMenuHome" component={AdminMenuScreen} options={{ headerShown: false }} />
      <Stack.Screen name="JadwalKontrol" component={AdminControlScheduleScreen} options={{ title: 'Jadwal Kontrol' }} />
      <Stack.Screen name="Laporan" component={AdminReportsScreen} options={{ title: 'Laporan & Export' }} />
      <Stack.Screen name="BroadcastNotif" component={AdminBroadcastScreen} options={{ title: 'Kirim Notifikasi' }} />
      <Stack.Screen name="Pengaturan" component={SettingsScreen} options={{ title: 'Pengaturan' }} />
      <Stack.Screen name="AdminUsers" component={AdminUsersScreen} options={{ title: 'Manajemen Akun Admin' }} />
    </Stack.Navigator>
  );
}

function AdminTabs() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Dashboard" component={AdminDashboardScreen} />
      <Tab.Screen name="Pasien" component={AdminPatientsStack} options={{ title: 'Pasien TB' }} />
      <Tab.Screen name="Pengobatan" component={AdminTreatmentScreen} options={{ title: 'Pengobatan' }} />
      <Tab.Screen name="Monitoring" component={AdminMonitoringScreen} options={{ title: 'Monitoring' }} />
      <Tab.Screen name="Menu" component={AdminMenuStack} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen message="Menyiapkan sesi TB Care..." />;

  return (
    <NavigationContainer>
      {!user ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      ) : user.role === 'pasien' ? (
        <PasienTabs />
      ) : (
        <AdminTabs />
      )}
    </NavigationContainer>
  );
}
