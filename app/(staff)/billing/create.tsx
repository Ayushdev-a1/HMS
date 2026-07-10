import { useMemo, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useBillingStore } from '../../../store/billingStore';
import { usePatientStore } from '../../../store/patientStore';
import { generateInvoiceNumber, formatCurrency } from '../../../utils/formatters';
import { Colors, Radius, Shadow, Spacing, TAX_RATE, Typography } from '../../../utils/constants';
import { previewInvoicePdf, shareInvoicePdf } from '../../../utils/pdfGenerator';

type ItemType = 'consultation' | 'medicine' | 'procedure';

export default function CreateInvoiceScreen() {
  const router = useRouter();
  const addInvoice = useBillingStore((state) => state.addInvoice);
  const patients = usePatientStore((state) => state.patients);
  const [patientId, setPatientId] = useState(patients[0]?.id || 'P001');
  const [consultation, setConsultation] = useState('500');
  const [medicine, setMedicine] = useState('0');
  const [procedure, setProcedure] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [notes, setNotes] = useState('');
  const patient = useMemo(() => patients.find((entry) => entry.id === patientId), [patientId, patients]);

  const subtotal = Number(consultation || 0) + Number(medicine || 0) + Number(procedure || 0);
  const taxAmount = subtotal * TAX_RATE;
  const total = subtotal + taxAmount - Number(discount || 0);

  const items = useMemo(
    () => [
      { id: '1', type: 'consultation' as ItemType, description: 'Consultation', quantity: 1, unitPrice: Number(consultation || 0), total: Number(consultation || 0) },
      { id: '2', type: 'medicine' as ItemType, description: 'Medicine', quantity: 1, unitPrice: Number(medicine || 0), total: Number(medicine || 0) },
      { id: '3', type: 'procedure' as ItemType, description: 'Procedure', quantity: 1, unitPrice: Number(procedure || 0), total: Number(procedure || 0) },
    ],
    [consultation, medicine, procedure]
  );

  const buildInvoice = () => ({
    id: `INV-${Date.now()}`,
    invoiceNumber: generateInvoiceNumber(),
    patientId,
    doctorId: 'D002',
    date: new Date().toISOString(),
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    items,
    taxRate: TAX_RATE,
    discount: Number(discount || 0),
    notes,
  });

  const composeWhatsAppMessage = () => {
    const totalAmount = subtotal + taxAmount - Number(discount || 0);
    return encodeURIComponent(
      `Hello ${patient?.name || 'Patient'}, your invoice total is ${formatCurrency(totalAmount)}. Notes: ${notes || 'N/A'}`
    );
  };

  const handlePreviewPdf = async () => {
    try {
      await previewInvoicePdf(buildInvoice(), patient);
    } catch {
      Alert.alert('Unable to preview PDF right now.');
    }
  };

  const handleSharePdf = async () => {
    try {
      await shareInvoicePdf(buildInvoice(), patient);
    } catch {
      Alert.alert('Unable to share PDF right now.');
    }
  };

  const handleWhatsApp = async () => {
    const message = composeWhatsAppMessage();
    const url = `whatsapp://send?phone=${patient?.phone || ''}&text=${message}`;
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      Alert.alert('WhatsApp is not available on this device.');
      return;
    }
    await Linking.openURL(url);
  };

  const handleSms = async () => {
    const message = composeWhatsAppMessage();
    const url = `sms:${patient?.phone || ''}${message ? `?body=${message}` : ''}`;
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      Alert.alert('SMS is not available on this device.');
      return;
    }
    await Linking.openURL(url);
  };

  const handleSave = () => {
    if (!patientId) {
      Alert.alert('Select a patient first');
      return;
    }
    const invoice = buildInvoice();
    addInvoice(invoice);
    router.replace('/(staff)/billing');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: Spacing.xl, flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Create Invoice</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Patient ID</Text>
        <TextInput value={patientId} onChangeText={setPatientId} style={styles.input} placeholder="P001" placeholderTextColor={Colors.textTertiary} />

        <Text style={styles.label}>Consultation</Text>
        <TextInput value={consultation} onChangeText={setConsultation} keyboardType="numeric" style={styles.input} />

        <Text style={styles.label}>Medicine</Text>
        <TextInput value={medicine} onChangeText={setMedicine} keyboardType="numeric" style={styles.input} />

        <Text style={styles.label}>Procedure</Text>
        <TextInput value={procedure} onChangeText={setProcedure} keyboardType="numeric" style={styles.input} />

        <Text style={styles.label}>Discount</Text>
        <TextInput value={discount} onChangeText={setDiscount} keyboardType="numeric" style={styles.input} />

        <Text style={styles.label}>Notes</Text>
        <TextInput value={notes} onChangeText={setNotes} style={styles.input} placeholder="Follow-up notes" placeholderTextColor={Colors.textTertiary} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Preview</Text>
        {items.map((item) => (
          <View key={item.id} style={styles.previewRow}>
            <Text style={styles.meta}>{item.description}</Text>
            <Text style={styles.meta}>{formatCurrency(item.total)}</Text>
          </View>
        ))}
        <View style={styles.previewRow}>
          <Text style={styles.meta}>GST</Text>
          <Text style={styles.meta}>{formatCurrency(taxAmount)}</Text>
        </View>
        <View style={styles.previewRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalLabel}>{formatCurrency(total)}</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Pressable style={styles.secondaryButton} onPress={handlePreviewPdf}>
          <Text style={styles.secondaryButtonText}>Preview PDF</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={handleSharePdf}>
          <Text style={styles.secondaryButtonText}>Share PDF</Text>
        </Pressable>
      </View>

      <View style={styles.actionsRow}>
        <Pressable style={styles.secondaryButton} onPress={handleWhatsApp}>
          <Text style={styles.secondaryButtonText}>Send WhatsApp</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={handleSms}>
          <Text style={styles.secondaryButtonText}>Send SMS</Text>
        </Pressable>
      </View>

      <Pressable style={styles.primaryButton} onPress={handleSave}>
        <Text style={styles.primaryButtonText}>Save Invoice</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: Spacing.base, minHeight: 0 },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.bold, marginBottom: Spacing.base },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, marginBottom: Spacing.base, ...Shadow.sm },
  sectionTitle: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.bold, marginBottom: 10 },
  label: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.semibold, marginTop: 10, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, color: Colors.textPrimary, backgroundColor: Colors.surface },
  previewRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  meta: { color: Colors.textSecondary },
  totalLabel: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.bold },
  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: Spacing.base },
  secondaryButton: { flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  secondaryButtonText: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.semibold },
  primaryButton: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center' },
  primaryButtonText: { color: Colors.textInverse, fontFamily: Typography.fontFamily.bold },
});