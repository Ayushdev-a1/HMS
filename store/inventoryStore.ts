import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MOCK_MEDICINES } from '../data/mockData';
import { LOW_STOCK_THRESHOLD } from '../utils/constants';

interface InventoryState {
  medicines: any[];
  searchQuery: string;
  filter: 'all' | 'low_stock' | 'prescription' | 'overdue';
  hasHydrated: boolean;
  setSearchQuery: (query: string) => void;
  setFilter: (filter: InventoryState['filter']) => void;
  getMedicine: (id: string) => any | undefined;
  getFilteredMedicines: () => any[];
  getLowStockMedicines: () => any[];
  addMedicine: (medicine: any) => void;
  updateMedicine: (id: string, data: Partial<any>) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      medicines: MOCK_MEDICINES,
      searchQuery: '',
      filter: 'all',
      hasHydrated: false,

      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setFilter: (filter) => set({ filter }),
      setHasHydrated: (value) => set({ hasHydrated: value }),

      getMedicine: (id) => get().medicines.find((medicine) => medicine.id === id),

      getFilteredMedicines: () => {
        const { medicines, searchQuery, filter } = get();
        const normalizedQuery = searchQuery.trim().toLowerCase();

        return medicines.filter((medicine) => {
          const matchesQuery =
            !normalizedQuery ||
            medicine.name.toLowerCase().includes(normalizedQuery) ||
            medicine.category.toLowerCase().includes(normalizedQuery) ||
            medicine.batchNumber.toLowerCase().includes(normalizedQuery);
          const isLowStock = medicine.stock <= Math.max(medicine.minStock, LOW_STOCK_THRESHOLD);
          const matchesFilter =
            filter === 'all' ||
            (filter === 'low_stock' && isLowStock) ||
            (filter === 'prescription' && medicine.requiresPrescription) ||
            (filter === 'overdue' && new Date(medicine.expiryDate).getTime() < Date.now());

          return matchesQuery && matchesFilter;
        });
      },

      getLowStockMedicines: () =>
        get().medicines.filter(
          (medicine) => medicine.stock <= Math.max(medicine.minStock, LOW_STOCK_THRESHOLD)
        ),

      addMedicine: (medicine) =>
        set((state) => ({ medicines: [medicine, ...state.medicines] })),

      updateMedicine: (id, data) =>
        set((state) => ({
          medicines: state.medicines.map((medicine) =>
            medicine.id === id ? { ...medicine, ...data } : medicine
          ),
        })),
    }),
    {
      name: 'hms-inventory',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ medicines: state.medicines, searchQuery: state.searchQuery, filter: state.filter }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);