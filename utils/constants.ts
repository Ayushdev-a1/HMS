// Design tokens and app-wide constants for MediCare HMS

export const Colors = {
  // Primary palette
  primary: '#1A6FBF',
  primaryLight: '#E8F4FF',
  primaryDark: '#135499',

  // Accent
  accent: '#00A878',
  accentLight: '#E0F7F1',

  // Semantic colors
  danger: '#E53935',
  dangerLight: '#FDECEA',
  warning: '#F59E0B',
  warningLight: '#FFF8E7',
  success: '#22C55E',
  successLight: '#DCFCE7',
  info: '#3B82F6',
  infoLight: '#EFF6FF',

  // Neutrals
  background: '#F5F7FA',
  surface: '#FFFFFF',
  border: '#E5E7EB',
  divider: '#F3F4F6',

  // Text
  textPrimary: '#1A1D23',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textInverse: '#FFFFFF',

  // Tab bar
  tabActive: '#1A6FBF',
  tabInactive: '#9CA3AF',
};

export const Typography = {
  fontFamily: {
    regular: 'Poppins_400Regular',
    medium: 'Poppins_500Medium',
    semibold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
  },
  size: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    '2xl': 28,
    '3xl': 32,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#1A6FBF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const HOSPITAL_NAME = 'MediCare Hospital';
export const HOSPITAL_ADDRESS = '123 Medical Drive, Mumbai, MH 400001';
export const HOSPITAL_PHONE = '+91 98765 43210';
export const HOSPITAL_EMAIL = 'billing@medicare.hospital';
export const HOSPITAL_GST = '27AABCU9603R1ZX';

export const TAX_RATE = 0.05; // 5% GST

export const DEMO_STAFF_EMAIL = 'staff@medicare.com';
export const DEMO_STAFF_PASSWORD = 'staff123';
export const DEMO_PATIENT_EMAIL = 'patient@example.com';
export const DEMO_PATIENT_PASSWORD = 'patient123';

export const LOW_STOCK_THRESHOLD = 20;

export const INVOICE_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
} as const;

export const APPOINTMENT_STATUS = {
  SCHEDULED: 'scheduled',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
} as const;

export const USER_ROLES = {
  STAFF: 'staff',
  PATIENT: 'patient',
} as const;
