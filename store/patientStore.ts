import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MOCK_PATIENTS } from '../data/mockData';

interface PatientState {
  patients: any[];
  searchQuery: string;
  filter: 'all' | 'active' | 'discharged';
  hasHydrated: boolean;
  setSearchQuery: (q: string) => void;
  setFilter: (f: 'all' | 'active' | 'discharged') => void;
  addPatient: (patient: any) => void;
  updatePatient: (id: string, data: Partial<any>) => void;
  getPatient: (id: string) => any | undefined;
  getFilteredPatients: () => any[];
  setHasHydrated: (value: boolean) => void;
}

export const usePatientStore = create<PatientState>()(
  persist(
    (set, get) => ({
      patients: MOCK_PATIENTS,
      searchQuery: '',
      filter: 'all',
      hasHydrated: false,

      setSearchQuery: (q) => set({ searchQuery: q }),
      setFilter: (f) => set({ filter: f }),
      setHasHydrated: (value) => set({ hasHydrated: value }),

      addPatient: (patient) =>
        set((state) => ({ patients: [patient, ...state.patients] })),

      updatePatient: (id, data) =>
        set((state) => ({
          patients: state.patients.map((p) => (p.id === id ? { ...p, ...data } : p)),
        })),

      getPatient: (id) => get().patients.find((p) => p.id === id),

      getFilteredPatients: () => {
        const { patients, searchQuery, filter } = get();
        return patients.filter((p) => {
          const matchesSearch =
            !searchQuery ||
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.phone.includes(searchQuery);
          const matchesFilter = filter === 'all' || p.status === filter;
          return matchesSearch && matchesFilter;
        });
      },
    }),
    {
      name: 'hms-patients',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        patients: state.patients,
        searchQuery: state.searchQuery,
        filter: state.filter,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
