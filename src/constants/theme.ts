export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  borderSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  danger: string;
  dangerSoft: string;
  tabBar: string;
  shadow: string;
  isDark: boolean;
}

export const lightTheme: ThemeColors = {
  background: '#F6F7FB',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#EEF1F6',
  border: '#E2E8F0',
  borderSubtle: '#F1F5F9',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  accent: '#6366F1',
  accentSoft: '#EEF2FF',
  success: '#10B981',
  successSoft: '#ECFDF5',
  warning: '#F59E0B',
  danger: '#EF4444',
  dangerSoft: '#FEF2F2',
  tabBar: '#FFFFFF',
  shadow: '#0F172A',
  isDark: false,
};

export const darkTheme: ThemeColors = {
  background: '#0B1120',
  surface: '#131C31',
  surfaceElevated: '#1A2540',
  surfaceMuted: '#1E293B',
  border: '#26334D',
  borderSubtle: '#1B253A',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#64748B',
  accent: '#818CF8',
  accentSoft: '#1E1B4B',
  success: '#34D399',
  successSoft: '#064E3B',
  warning: '#FBBF24',
  danger: '#F87171',
  dangerSoft: '#450A0A',
  tabBar: '#111827',
  shadow: '#000000',
  isDark: true,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 26,
  full: 9999,
} as const;
