import { useWindowDimensions } from 'react-native';

export const colors = {
  ink: '#0F172A',
  muted: '#475569',
  subtle: '#64748B',
  primary: '#0D9488',
  primaryDark: '#0F766E',
  sky: '#0284C7',
  indigo: '#4F46E5',
  success: '#10B981',
  warning: '#D97706',
  danger: '#DC2626',
  white: '#FFFFFF',
  border: 'rgba(15, 23, 42, 0.08)',
  inputBg: 'rgba(255, 255, 255, 0.88)',
  glassBg: 'rgba(255, 255, 255, 0.72)',
  glassBorder: 'rgba(255, 255, 255, 0.78)',
  softTeal: 'rgba(13, 148, 136, 0.12)',
  softSky: 'rgba(2, 132, 199, 0.12)',
  softSuccess: 'rgba(16, 185, 129, 0.14)',
  softWarning: 'rgba(245, 158, 11, 0.15)',
  softDanger: 'rgba(239, 68, 68, 0.14)',
};

export const gradients = {
  hero: ['#0369A1', '#0D9488', '#059669'],
  primary: ['#0EA5E9', '#0D9488'],
  surface: ['#E0F2FE', '#ECFDF5', '#F0F9FF'],
  success: ['#10B981', '#047857'],
  warning: ['#F59E0B', '#D97706'],
  danger: ['#F43F5E', '#DC2626'],
  indigo: ['#6366F1', '#0EA5E9'],
  loading: ['#0F172A', '#115E59', '#0369A1'],
};

export const PHASE_LABELS = {
  fase_intensif: 'Fase Intensif',
  fase_lanjutan: 'Fase Lanjutan',
  selesai: 'Selesai',
};

export const TREATMENT_STATUS_LABELS = {
  dalam_pengobatan: { label: 'Dalam Pengobatan', bg: colors.softSky, text: '#0369A1' },
  sembuh: { label: 'Sembuh', bg: colors.softSuccess, text: '#047857' },
  pengobatan_lengkap: { label: 'Pengobatan Lengkap', bg: colors.softTeal, text: '#0F766E' },
  putus_berobat: { label: 'Putus Berobat', bg: colors.softDanger, text: '#B91C1C' },
};

export const MED_STATUS_STYLE = {
  menunggu: { bg: colors.softWarning, text: '#B45309', label: 'Menunggu' },
  diminum: { bg: colors.softSuccess, text: '#047857', label: 'Sudah Diminum' },
  terlewat: { bg: colors.softDanger, text: '#B91C1C', label: 'Terlewat' },
};

export const CONTROL_STATUS_STYLE = {
  terjadwal: { bg: colors.softSky, text: '#0369A1', label: 'Terjadwal' },
  hadir: { bg: colors.softSuccess, text: '#047857', label: 'Hadir' },
  terlambat: { bg: colors.softDanger, text: '#B91C1C', label: 'Terlambat' },
  dibatalkan: { bg: 'rgba(100,116,139,0.14)', text: '#475569', label: 'Dibatalkan' },
};

export const SEVERITY_STYLE = {
  tidak_ada: { bg: colors.softSuccess, text: '#047857', label: 'Tidak Ada' },
  ringan: { bg: colors.softSky, text: '#0369A1', label: 'Ringan' },
  sedang: { bg: colors.softWarning, text: '#B45309', label: 'Sedang' },
  berat: { bg: colors.softDanger, text: '#B91C1C', label: 'Berat' },
};

export function useResponsive() {
  const { width, height, fontScale } = useWindowDimensions();
  const isCompact = width < 360;
  const isTablet = width >= 720;
  const isWide = width >= 1024;
  const kpiColumns = isTablet ? 4 : 2;
  const contentMaxWidth = isWide ? 1040 : isTablet ? 860 : 560;
  const padding = isCompact ? 12 : isTablet ? 24 : 16;

  return { width, height, fontScale, isCompact, isTablet, isWide, kpiColumns, contentMaxWidth, padding };
}
