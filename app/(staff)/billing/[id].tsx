import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useBillingStore } from '../../../store/billingStore';
import { usePatientStore } from '../../../store/patientStore';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';
import { previewInvoicePdf, shareInvoicePdf } from '../../../utils/pdfGenerator';

export default function InvoiceDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const invoice = useBillingStore((state) => state.getInvoice(id));
  const updateInvoiceStatus = useBillingStore((state) => state.updateInvoiceStatus);
  const patient = usePatientStore((state) => state.getPatient(invoice?.patientId || ''));

  if (!invoice) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Invoice not found</Text>
      </View>
    );
  }

  const subtotal = invoice.items.reduce((sum: number, item: any) => sum + item.total, 0);
  const tax = subtotal * (invoice.taxRate || 0.05);
  const total = subtotal + tax - (invoice.discount || 0);

  const handlePreview = async () => {
    try {
      await previewInvoicePdf(invoice, patient);
    } catch {
      Alert.alert('Unable to preview PDF right now.');
    }
  };

  const handleShare = async () => {
    try {
      await shareInvoicePdf(invoice, patient);
    } catch {
      Alert.alert('Unable to share PDF right now.');
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: Spacing.xl }}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>Back</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.title}>{invoice.invoiceNumber}</Text>
        <Text style={styles.meta}>{patient?.name || invoice.patientId}</Text>
        <Text style={styles.meta}>Date: {formatDateTime(invoice.date)}</Text>
        <Text style={styles.meta}>Due: {formatDateTime(invoice.dueDate)}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Items</Text>
        {invoice.items.map((item: any) => (
          <View key={item.id} style={styles.row}>
            <Text style={styles.meta}>{item.description}</Text>
            <Text style={styles.meta}>{formatCurrency(item.total)}</Text>
          </View>
        ))}
        <View style={styles.row}><Text style={styles.meta}>GST</Text><Text style={styles.meta}>{formatCurrency(tax)}</Text></View>
        <View style={styles.row}><Text style={styles.total}>Total</Text><Text style={styles.total}>{formatCurrency(total)}</Text></View>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.primaryButton} onPress={() => updateInvoiceStatus(invoice.id, 'paid')}>
          <Text style={styles.primaryButtonText}>Mark Paid</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={handlePreview}>
          <Text style={styles.secondaryButtonText}>Preview PDF</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={handleShare}>
          <Text style={styles.secondaryButtonText}>Share PDF</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => router.push('/(staff)/billing/create')}>
          <Text style={styles.secondaryButtonText}>Create Similar</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: Spacing.base },
  back: { color: Colors.primary, fontFamily: Typography.fontFamily.semibold, marginBottom: Spacing.base },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, marginBottom: Spacing.base, ...Shadow.sm },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.bold },
  sectionTitle: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.bold, marginBottom: 10 },
  meta: { color: Colors.textSecondary, lineHeight: 20, marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  total: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.bold },
  actions: { gap: 10 },
  primaryButton: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center' },
  primaryButtonText: { color: Colors.textInverse, fontFamily: Typography.fontFamily.bold },
  secondaryButton: { backgroundColor: Colors.surface, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  secondaryButtonText: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.semibold },
});