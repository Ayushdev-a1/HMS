import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { useAppointmentStore } from '../../store/appointmentStore';
import { useBillingStore } from '../../store/billingStore';
import { useInventoryStore } from '../../store/inventoryStore';
import { usePatientStore } from '../../store/patientStore';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../utils/constants';

export default function StaffDashboard() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const invoices = useBillingStore((state) => state.invoices);
  const patients = usePatientStore((state) => state.patients);
  const medicines = useInventoryStore((state) => state.medicines);
  const appointments = useAppointmentStore((state) => state.appointments);

  const revenue = useMemo(() => {
    const today = new Date().toDateString();

    return invoices
      .filter((invoice) => new Date(invoice.date).toDateString() === today && invoice.status === 'paid')
      .reduce((sum, invoice) => {
        const subtotal = invoice.items.reduce((subtotalTotal: number, item: any) => subtotalTotal + item.total, 0);
        const tax = subtotal * (invoice.taxRate || 0.05);
        return sum + subtotal + tax - (invoice.discount || 0);
      }, 0);
  }, [invoices]);

  const totalPatients = patients.length;
  const activePatients = patients.filter((patient) => patient.status === 'active').length;
  const lowStockMedicines = useMemo(
    () => medicines.filter((medicine) => medicine.stock <= Math.max(medicine.minStock, 5)),
    [medicines]
  );
  const upcomingAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.status === 'scheduled').slice(0, 3),
    [appointments]
  );

  const recentPatients = useMemo(() => patients.slice(0, 3), [patients]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>Staff Dashboard</Text>
          <Text style={styles.title}>Operational snapshot</Text>
        </View>
        <Pressable
          style={styles.iconButton}
          onPress={async () => {
            await logout();
            router.replace('/login');
          }}
        >
          <MaterialCommunityIcons name="logout" size={20} color={Colors.primary} />
        </Pressable>
      </View>

      <View style={styles.kpiGrid}>
        <KpiCard label="Today\'s revenue" value={formatCurrency(revenue)} />
        <KpiCard label="Patients" value={String(totalPatients)} />
        <KpiCard label="Active" value={String(activePatients)} />
        <KpiCard label="Low stock" value={String(lowStockMedicines.length)} tone="danger" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent patients</Text>
        <FlatList
          data={recentPatients}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => (
            <View style={styles.rowCard}>
              <View>
                <Text style={styles.rowTitle}>{item.name}</Text>
                <Text style={styles.rowMeta}>Last visit {formatDateTime(item.lastVisit)}</Text>
              </View>
              <Text style={[styles.badge, item.status === 'active' ? styles.badgeActive : styles.badgeMuted]}>{item.status}</Text>
            </View>
          )}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming appointments</Text>
        {upcomingAppointments.map((appointment) => (
          <View key={appointment.id} style={styles.rowCard}>
            <View>
              <Text style={styles.rowTitle}>{appointment.patientId} • {appointment.doctorId}</Text>
              <Text style={styles.rowMeta}>{formatDateTime(appointment.date)}</Text>
            </View>
            <Text style={[styles.badge, styles.badgeActive]}>{appointment.status}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Low stock alerts</Text>
        {lowStockMedicines.slice(0, 3).map((medicine) => (
          <View key={medicine.id} style={styles.rowCard}>
            <View>
              <Text style={styles.rowTitle}>{medicine.name}</Text>
              <Text style={styles.rowMeta}>{medicine.category}</Text>
            </View>
            <Text style={[styles.badge, styles.badgeMuted]}>{medicine.stock} left</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function KpiCard({ label, value, tone = 'default' }: { label: string; value: string; tone?: 'default' | 'danger' }) {
  return (
    <View style={styles.kpiCard}>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={[styles.kpiValue, tone === 'danger' && styles.kpiValueDanger]}>{value}</Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kicker: {
    color: Colors.textSecondary,
    fontSize: Typography.size.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Typography.fontFamily.semibold,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.size.xl,
    fontFamily: Typography.fontFamily.bold,
    marginTop: 4,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    ...Shadow.sm,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  kpiLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.size.xs,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  kpiValue: {
    color: Colors.textPrimary,
    fontSize: Typography.size.lg,
    fontFamily: Typography.fontFamily.bold,
  },
  kpiValueDanger: {
    color: Colors.danger,
  },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.size.md,
    fontFamily: Typography.fontFamily.bold,
    marginBottom: 12,
  },
  rowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
  },
  rowTitle: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
  },
  rowMeta: {
    color: Colors.textSecondary,
    marginTop: 4,
  },
  badge: {
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    textTransform: 'capitalize',
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.size.xs,
  },
  badgeActive: {
    backgroundColor: Colors.successLight,
    color: Colors.success,
  },
  badgeMuted: {
    backgroundColor: Colors.warningLight,
    color: Colors.warning,
  },
});