import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { useAppointmentStore } from '../../store/appointmentStore';
import { useBillingStore } from '../../store/billingStore';
import { usePatientStore } from '../../store/patientStore';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../utils/constants';

export default function PatientHome() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const patientId = user?.patientId || 'P002';
  const patient = usePatientStore((state) => state.getPatient(patientId));
  const invoices = useBillingStore((state) => state.invoices);
  const appointments = useAppointmentStore((state) => state.appointments);

  const patientInvoices = useMemo(
    () => invoices.filter((invoice) => invoice.patientId === patientId),
    [invoices, patientId]
  );

  const nextAppointment = useMemo(() => {
    const upcoming = appointments
      .filter((appointment) => appointment.patientId === patientId && appointment.status === 'scheduled')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
    return upcoming ? formatDateTime(upcoming.date) : 'No upcoming appointment';
  }, [appointments, patientId]);

  return (
    <View style={styles.screen}>
      <View style={styles.hero}>
        <View style={styles.heroHeader}>
          <Text style={styles.kicker}>Patient Portal</Text>
          <Pressable
            style={styles.iconButton}
            onPress={async () => {
              await logout();
              router.replace('/login');
            }}
          >
            <MaterialCommunityIcons name="logout" size={18} color={Colors.primary} />
          </Pressable>
        </View>
        <Text style={styles.title}>Welcome, {patient?.name || user?.name || 'Patient'}</Text>
        <Text style={styles.subtitle}>Next appointment: {nextAppointment}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Recent invoices</Text>
        {patientInvoices.slice(0, 2).map((invoice) => (
          <View key={invoice.id} style={styles.row}>
            <View>
              <Text style={styles.rowTitle}>{invoice.invoiceNumber}</Text>
              <Text style={styles.rowMeta}>{formatDateTime(invoice.date)}</Text>
            </View>
            <Text style={styles.amount}>{formatCurrency(invoice.items.reduce((sum: number, item: any) => sum + item.total, 0))}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.base,
    gap: Spacing.base,
  },
  hero: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    ...Shadow.md,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kicker: {
    color: Colors.primaryLight,
    fontSize: Typography.size.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Typography.fontFamily.semibold,
  },
  title: {
    color: Colors.textInverse,
    fontSize: Typography.size['2xl'],
    fontFamily: Typography.fontFamily.bold,
    marginTop: 8,
  },
  subtitle: {
    color: Colors.primaryLight,
    marginTop: 8,
    fontSize: Typography.size.base,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.bold,
    marginBottom: 12,
  },
  row: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowTitle: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
  },
  rowMeta: {
    color: Colors.textSecondary,
    marginTop: 4,
  },
  amount: {
    color: Colors.primary,
    fontFamily: Typography.fontFamily.bold,
  },
});