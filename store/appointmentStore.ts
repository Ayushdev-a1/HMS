import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MOCK_APPOINTMENTS } from '../data/mockData';
import { APPOINTMENT_STATUS } from '../utils/constants';

interface AppointmentState {
  appointments: any[];
  filter: 'all' | 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  hasHydrated: boolean;
  setFilter: (filter: AppointmentState['filter']) => void;
  getAppointment: (id: string) => any | undefined;
  getFilteredAppointments: () => any[];
  getPatientAppointments: (patientId: string) => any[];
  getUpcomingAppointments: () => any[];
  addAppointment: (appointment: any) => void;
  updateAppointment: (id: string, data: Partial<any>) => void;
  toggleReminder: (id: string) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useAppointmentStore = create<AppointmentState>()(
  persist(
    (set, get) => ({
      appointments: MOCK_APPOINTMENTS,
      filter: 'all',
      hasHydrated: false,

      setFilter: (filter) => set({ filter }),
      setHasHydrated: (value) => set({ hasHydrated: value }),

      getAppointment: (id) => get().appointments.find((appointment) => appointment.id === id),

      getFilteredAppointments: () => {
        const { appointments, filter } = get();
        return appointments.filter((appointment) => filter === 'all' || appointment.status === filter);
      },

      getPatientAppointments: (patientId) =>
        get().appointments.filter((appointment) => appointment.patientId === patientId),

      getUpcomingAppointments: () =>
        get()
          .appointments.filter((appointment) => appointment.status === APPOINTMENT_STATUS.SCHEDULED)
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),

      addAppointment: (appointment) =>
        set((state) => ({ appointments: [appointment, ...state.appointments] })),

      updateAppointment: (id, data) =>
        set((state) => ({
          appointments: state.appointments.map((appointment) =>
            appointment.id === id ? { ...appointment, ...data } : appointment
          ),
        })),

      toggleReminder: (id) =>
        set((state) => ({
          appointments: state.appointments.map((appointment) =>
            appointment.id === id
              ? { ...appointment, reminderSent: !appointment.reminderSent }
              : appointment
          ),
        })),
    }),
    {
      name: 'hms-appointments',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ appointments: state.appointments, filter: state.filter }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);