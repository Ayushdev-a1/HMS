import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useBillingStore } from '../../../store/billingStore';
import { usePatientStore } from '../../../store/patientStore';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';
import { Card, PrimaryButton } from '../../../utils/ui';

export default function BillingScreen() {
  const router = useRouter();
  const invoices = useBillingStore((state) => state.invoices);
  const filter = useBillingStore((state) => state.filter);
  const setFilter = useBillingStore((state) => state.setFilter);
  const patientLookup = usePatientStore((state) => state.getPatient);

  const filteredInvoices = useMemo(
    () => (filter === 'all' ? invoices : invoices.filter((invoice) => invoice.status === filter)),
    [filter, invoices]
  );

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Billing</Text>
      <View style={styles.filters}>
        {(['all', 'pending', 'paid', 'overdue'] as const).map((option) => (
          <Text key={option} onPress={() => setFilter(option)} style={styles.filter}>
            {option.toUpperCase()}
          </Text>
        ))}
      </View>
      <PrimaryButton label="Create Invoice" onPress={() => router.push('/(staff)/billing/create')} style={styles.fab} />
      <FlatList
        data={filteredInvoices}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => {
          const patient = patientLookup(item.patientId);
          const subtotal = item.items.reduce((sum: number, entry: any) => sum + entry.total, 0);
          const total = subtotal + subtotal * (item.taxRate || 0.05) - (item.discount || 0);

          return (
            <Card style={styles.card}>
              <Pressable style={{ flex: 1 }} onPress={() => router.push(`/(staff)/billing/${item.id}`)}>
              <View style={styles.row}>
                <View>
                  <Text style={styles.cardTitle}>{item.invoiceNumber}</Text>
                  <Text style={styles.cardMeta}>{patient?.name || item.patientId}</Text>
                </View>
                <Text style={[styles.status, item.status === 'paid' ? styles.paid : item.status === 'overdue' ? styles.overdue : styles.pending]}>
                  {item.status}
                </Text>
              </View>
              <View style={styles.footerRow}>
                <Text style={styles.cardMeta}>{formatDateTime(item.date)}</Text>
                <Text style={styles.amount}>{formatCurrency(total)}</Text>
              </View>
              </Pressable>
            </Card>
          );
        }}
      />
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
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.size.xl,
    fontFamily: Typography.fontFamily.bold,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filter: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.size.xs,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
  },
  cardMeta: {
    color: Colors.textSecondary,
    marginTop: 4,
  },
  amount: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.bold,
  },
  fab: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  fabText: {
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily.semibold,
  },
  status: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    textTransform: 'uppercase',
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.semibold,
  },
  paid: {
    backgroundColor: Colors.successLight,
    color: Colors.success,
  },
  pending: {
    backgroundColor: Colors.warningLight,
    color: Colors.warning,
  },
  overdue: {
    backgroundColor: Colors.dangerLight,
    color: Colors.danger,
  },
});