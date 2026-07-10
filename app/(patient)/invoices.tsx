import { useMemo } from 'react';
import { Alert, Pressable, FlatList, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useBillingStore } from '../../store/billingStore';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../utils/constants';
import { shareInvoicePdf } from '../../utils/pdfGenerator';
import { usePatientStore } from '../../store/patientStore';

export default function PatientInvoicesScreen() {
  const user = useAuthStore((state) => state.user);
  const patientId = user?.patientId || 'P002';
  const invoices = useBillingStore((state) => state.invoices);
  const patient = usePatientStore((state) => state.getPatient(user?.patientId || 'P002'));
  const patientInvoices = useMemo(
    () => invoices.filter((invoice) => invoice.patientId === patientId),
    [invoices, patientId]
  );

  const handleDownload = async (invoice: any) => {
    try {
      await shareInvoicePdf(invoice, patient);
    } catch {
      Alert.alert('Unable to download PDF right now.');
    }
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>My invoices</Text>
      <FlatList
        data={patientInvoices}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => {
          const total = item.items.reduce((sum: number, entry: any) => sum + entry.total, 0);
          return (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.invoiceNumber}</Text>
              <Text style={styles.cardMeta}>{formatDateTime(item.date)}</Text>
              <Text style={styles.amount}>{formatCurrency(total)}</Text>
              <Pressable style={styles.downloadButton} onPress={() => handleDownload(item)}>
                <Text style={styles.downloadButtonText}>Download PDF</Text>
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: Spacing.base, gap: Spacing.base },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.bold },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, ...Shadow.sm },
  cardTitle: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.semibold },
  cardMeta: { color: Colors.textSecondary, marginTop: 4 },
  amount: { color: Colors.primary, marginTop: 10, fontFamily: Typography.fontFamily.bold },
  downloadButton: { marginTop: 12, borderRadius: Radius.md, paddingVertical: 10, alignItems: 'center', backgroundColor: Colors.primaryLight },
  downloadButtonText: { color: Colors.primary, fontFamily: Typography.fontFamily.semibold },
});