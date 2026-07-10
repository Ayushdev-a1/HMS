import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../store/authStore';
import { useAppointmentStore } from '../store/appointmentStore';
import { useBillingStore } from '../store/billingStore';
import { useDoctorStore } from '../store/doctorStore';
import { useInventoryStore } from '../store/inventoryStore';
import { usePatientStore } from '../store/patientStore';
import { Colors } from '../utils/constants';

// Inject minimal web CSS to ensure the app root fills the viewport and allows scrolling
function ensureWebRootStyles() {
  if (typeof document === 'undefined') return;
  const id = 'medicare-global-web-styles';
  if (document.getElementById(id)) return;
  const style = document.createElement('style');
  style.id = id;
  style.innerHTML = `
    html, body, #root, #__next { height: 100%; }
    body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
    #root { display: flex; }
  `;
  document.head.appendChild(style);
}
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';

export default function RootLayout() {
  const loadSession = useAuthStore((state) => state.loadSession);
  const isLoading = useAuthStore((state) => state.isLoading);
  const authHydrated = useAuthStore((state) => state.user !== null || state.role !== null || !state.isLoading);
  const patientsHydrated = usePatientStore((state) => state.hasHydrated);
  const doctorsHydrated = useDoctorStore((state) => state.hasHydrated);
  const inventoryHydrated = useInventoryStore((state) => state.hasHydrated);
  const billingHydrated = useBillingStore((state) => state.hasHydrated);
  const appointmentsHydrated = useAppointmentStore((state) => state.hasHydrated);
  const [fontsLoaded] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold });

  useEffect(() => {
    void loadSession();
    ensureWebRootStyles();
  }, [loadSession]);

  const storesHydrated =
    patientsHydrated && doctorsHydrated && inventoryHydrated && billingHydrated && appointmentsHydrated && authHydrated;

  if (isLoading || !fontsLoaded || !storesHydrated) {
    return (
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
        <StatusBar style="dark" />
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}