import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MOCK_INVOICES } from '../data/mockData';
import { INVOICE_STATUS } from '../utils/constants';

interface BillingState {
  invoices: any[];
  filter: 'all' | 'pending' | 'paid' | 'overdue';
  hasHydrated: boolean;
  setFilter: (f: any) => void;
  getInvoice: (id: string) => any | undefined;
  getPatientInvoices: (patientId: string) => any[];
  getFilteredInvoices: () => any[];
  addInvoice: (invoice: any) => void;
  updateInvoiceStatus: (id: string, status: string) => void;
  getTodayRevenue: () => number;
  getTotalRevenue: () => number;
  getPendingCount: () => number;
  setHasHydrated: (value: boolean) => void;
}

export const useBillingStore = create<BillingState>()(
  persist(
    (set, get) => ({
      invoices: MOCK_INVOICES,
      filter: 'all',
      hasHydrated: false,

      setFilter: (f) => set({ filter: f }),
      setHasHydrated: (value) => set({ hasHydrated: value }),

      getInvoice: (id) => get().invoices.find((inv) => inv.id === id),

      getPatientInvoices: (patientId) =>
        get().invoices.filter((inv) => inv.patientId === patientId),

      getFilteredInvoices: () => {
        const { invoices, filter } = get();
        if (filter === 'all') return invoices;
        return invoices.filter((inv) => inv.status === filter);
      },

      addInvoice: (invoice) =>
        set((state) => ({ invoices: [invoice, ...state.invoices] })),

      updateInvoiceStatus: (id, status) =>
        set((state) => ({
          invoices: state.invoices.map((inv) =>
            inv.id === id ? { ...inv, status } : inv
          ),
        })),

      getTodayRevenue: () => {
        const today = new Date().toDateString();
        return get()
          .invoices.filter(
            (inv) =>
              new Date(inv.date).toDateString() === today &&
              inv.status === INVOICE_STATUS.PAID
          )
          .reduce((sum, inv) => {
            const sub = inv.items.reduce((s: number, i: any) => s + i.total, 0);
            const tax = sub * (inv.taxRate || 0.05);
            return sum + sub + tax - (inv.discount || 0);
          }, 0);
      },

      getTotalRevenue: () => {
        return get()
          .invoices.filter((inv) => inv.status === INVOICE_STATUS.PAID)
          .reduce((sum, inv) => {
            const sub = inv.items.reduce((s: number, i: any) => s + i.total, 0);
            const tax = sub * (inv.taxRate || 0.05);
            return sum + sub + tax - (inv.discount || 0);
          }, 0);
      },

      getPendingCount: () =>
        get().invoices.filter(
          (inv) =>
            inv.status === INVOICE_STATUS.PENDING ||
            inv.status === INVOICE_STATUS.OVERDUE
        ).length,
    }),
    {
      name: 'hms-billing',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ invoices: state.invoices, filter: state.filter }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
