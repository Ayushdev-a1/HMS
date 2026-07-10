import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEMO_STAFF_EMAIL, DEMO_STAFF_PASSWORD, DEMO_PATIENT_EMAIL, DEMO_PATIENT_PASSWORD, USER_ROLES } from '../utils/constants';
import { MOCK_PATIENTS } from '../data/mockData';

interface AuthState {
  user: any | null;
  role: 'staff' | 'patient' | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string, role: 'staff' | 'patient') => Promise<boolean>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  role: null,
  isLoading: false,
  error: null,

  login: async (email, password, role) => {
    set({ isLoading: true, error: null });

    await new Promise((r) => setTimeout(r, 800)); // Simulate network

    if (role === USER_ROLES.STAFF) {
      if (email === DEMO_STAFF_EMAIL && password === DEMO_STAFF_PASSWORD) {
        const user = {
          id: 'STAFF001',
          name: 'Dr. Admin Kumar',
          email,
          role: USER_ROLES.STAFF,
          token: 'mock-jwt-token-staff',
          department: 'Administration',
        };
        await AsyncStorage.setItem('hms_session', JSON.stringify(user));
        set({ user, role: USER_ROLES.STAFF, isLoading: false });
        return true;
      }
    } else {
      if (email === DEMO_PATIENT_EMAIL && password === DEMO_PATIENT_PASSWORD) {
        const patient = MOCK_PATIENTS.find((p) => p.email === email);
        const user = {
          id: patient?.id || 'P002',
          name: patient?.name || 'Meera Patel',
          email,
          role: USER_ROLES.PATIENT,
          token: 'mock-jwt-token-patient',
          patientId: patient?.id || 'P002',
        };
        await AsyncStorage.setItem('hms_session', JSON.stringify(user));
        set({ user, role: USER_ROLES.PATIENT, isLoading: false });
        return true;
      }
    }

    set({ error: 'Invalid credentials. Please try again.', isLoading: false });
    return false;
  },

  logout: async () => {
    await AsyncStorage.removeItem('hms_session');
    set({ user: null, role: null });
  },

  loadSession: async () => {
    set({ isLoading: true });
    const session = await AsyncStorage.getItem('hms_session');
    if (session) {
      const user = JSON.parse(session);
      set({ user, role: user.role, isLoading: false });
    } else {
      set({ isLoading: false });
    }
  },
}));
