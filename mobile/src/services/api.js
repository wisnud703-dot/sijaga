import axios from 'axios';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

export const API_URL =
  Constants.expoConfig?.extra?.apiUrl ||
  'https://sijaga-production.up.railway.app/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    if (config.url === '/auth/login') return config;
    const token = await SecureStore.getItemAsync('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      error.message = 'Tidak dapat terhubung ke server TB Care. Periksa koneksi internet Anda.';
    } else if (error.response.data?.message) {
      error.message = error.response.data.message;
    } else if (error.response.status === 401) {
      error.message = 'Sesi login telah berakhir atau kredensial salah.';
    }
    return Promise.reject(error);
  }
);

export const loginApi = (email, password) =>
  api.post('/auth/login', { email: email.trim().toLowerCase(), password });
export const meApi = () => api.get('/auth/me');
export const updateProfileApi = (data) => api.put('/auth/profile', data);
export const changePasswordApi = (data) => api.put('/auth/change-password', data);
export const savePushToken = (expoPushToken) => api.post('/auth/push-token', { expoPushToken });

export const pasienGetDashboard = () => api.get('/pasien/dashboard');
export const pasienGetProfile = () => api.get('/pasien/profile');
export const pasienGetTodaySchedule = () => api.get('/pasien/schedule/today');
export const pasienGetHistory = (params) => api.get('/pasien/history', { params });
export const pasienConfirmTaken = (logId, data) => api.put(`/pasien/logs/${logId}/confirm`, data || {});
export const pasienGetHealthReports = () => api.get('/pasien/health-reports');
export const pasienCreateHealthReport = (data) => api.post('/pasien/health-reports', data);
export const pasienGetControlSchedules = () => api.get('/pasien/control-schedules');
export const pasienGetNotifications = (params) => api.get('/pasien/notifications', { params });
export const pasienMarkNotificationRead = (id) => api.put(`/pasien/notifications/${id}/read`);
export const pasienMarkAllNotificationsRead = () => api.put('/pasien/notifications/read-all');

export const adminGetDashboard = () => api.get('/admin/dashboard');
export const adminGetPatients = (params) => api.get('/admin/patients', { params });
export const adminCreatePatient = (data) => api.post('/admin/patients', data);
export const adminGetPatientDetail = (patientId) => api.get(`/admin/patients/${patientId}`);
export const adminUpdatePatient = (patientId, data) => api.put(`/admin/patients/${patientId}`, data);
export const adminDeletePatient = (patientId) => api.delete(`/admin/patients/${patientId}`);

export const adminUpdateTreatment = (patientId, data) => api.put(`/admin/patients/${patientId}/treatment`, data);
export const adminAddMedication = (data) => api.post('/admin/medications', data);
export const adminGetMedicationsByPatient = (patientId) => api.get(`/admin/medications/patient/${patientId}`);
export const adminUpdateScheduleTime = (scheduleId, data) => api.put(`/admin/medications/schedule/${scheduleId}`, data);
export const adminToggleMedication = (medicationId) => api.put(`/admin/medications/${medicationId}/deactivate`);

export const adminGetMedicationMonitoring = (params) => api.get('/admin/monitoring/medications', { params });
export const adminGetPatientAdherence = (patientId) => api.get(`/admin/patients/${patientId}/adherence`);
export const adminGetHealthReportsMonitoring = (params) => api.get('/admin/monitoring/health-reports', { params });
export const adminReviewHealthReport = (reportId, data) => api.put(`/admin/monitoring/health-reports/${reportId}/review`, data);

export const adminGetControlSchedules = (params) => api.get('/admin/control-schedules', { params });
export const adminCreateControlSchedule = (data) => api.post('/admin/control-schedules', data);
export const adminUpdateControlSchedule = (id, data) => api.put(`/admin/control-schedules/${id}`, data);
export const adminDeleteControlSchedule = (id) => api.delete(`/admin/control-schedules/${id}`);

export const adminGetReports = () => api.get('/admin/reports');
export const adminBroadcastNotification = (data) => api.post('/admin/notifications/broadcast', data);

export const adminGetPuskesmas = () => api.get('/admin/puskesmas');
export const adminUpdatePuskesmas = (data) => api.put('/admin/puskesmas', data);
export const adminGetUsers = (role) => api.get('/admin/users', { params: role ? { role } : {} });
export const adminCreateUser = (data) => api.post('/admin/users', data);
export const adminUpdateUser = (id, data) => api.put(`/admin/users/${id}`, data);
export const adminDeleteUser = (id) => api.delete(`/admin/users/${id}`);

export default api;
