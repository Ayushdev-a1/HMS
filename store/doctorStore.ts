import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MOCK_DOCTORS } from '../data/mockData';

interface DoctorState {
  doctors: any[];
  searchQuery: string;
  hasHydrated: boolean;
  setSearchQuery: (query: string) => void;
  getDoctor: (id: string) => any | undefined;
  getFilteredDoctors: () => any[];
  addDoctor: (doctor: any) => void;
  updateDoctor: (id: string, data: Partial<any>) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useDoctorStore = create<DoctorState>()(
  persist(
    (set, get) => ({
      doctors: MOCK_DOCTORS,
      searchQuery: '',
      hasHydrated: false,

      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setHasHydrated: (value) => set({ hasHydrated: value }),

      getDoctor: (id) => get().doctors.find((doctor) => doctor.id === id),

      getFilteredDoctors: () => {
        const { doctors, searchQuery } = get();
        const normalizedQuery = searchQuery.trim().toLowerCase();

        return doctors.filter((doctor) => {
          return (
            !normalizedQuery ||
            doctor.name.toLowerCase().includes(normalizedQuery) ||
            doctor.specialty.toLowerCase().includes(normalizedQuery)
          );
        });
      },

      addDoctor: (doctor) =>
        set((state) => ({ doctors: [doctor, ...state.doctors] })),

      updateDoctor: (id, data) =>
        set((state) => ({
          doctors: state.doctors.map((doctor) =>
            doctor.id === id ? { ...doctor, ...data } : doctor
          ),
        })),
    }),
    {
      name: 'hms-doctors',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ doctors: state.doctors, searchQuery: state.searchQuery }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);