import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useBillingStore } from '../../../store/billingStore';
import { usePatientStore } from '../../../store/patientStore';
import { MOCK_PRESCRIPTIONS } from '../../../data/mockData';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';

export default function PatientDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const patientId = Array.isArray(id) ? id[0] : id;
  const patient = usePatientStore((state) => state.getPatient(patientId));
  const invoices = useBillingStore((state) => state.invoices);
  const prescriptions = useMemo(
    () => MOCK_PRESCRIPTIONS.filter((item) => item.patientId === patientId),
    [patientId]
  );
  const patientInvoices = useMemo(
    () => invoices.filter((invoice) => invoice.patientId === patientId),
    [invoices, patientId]
  );
  const uploadedReports = Array.isArray(patient?.reports) ? patient.reports : [];

  if (!patient) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Patient not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: Spacing.xl }}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>Back</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.title}>{patient.name}</Text>
        <Text style={styles.meta}>{patient.id} • {patient.gender} • {patient.age} years</Text>
        <Text style={styles.meta}>DOB: {patient.dob} • Blood type: {patient.bloodType}</Text>
        <Text style={styles.meta}>Allergies: {patient.allergies.length ? patient.allergies.join(', ') : 'None'}</Text>
        <Text style={styles.meta}>Conditions: {patient.conditions.length ? patient.conditions.join(', ') : 'None'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Medical history</Text>
        <Text style={styles.meta}>Registered on {patient.registeredOn}</Text>
        <Text style={styles.meta}>Last visit {formatDateTime(patient.lastVisit)}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Linked invoices</Text>
        {patientInvoices.map((invoice) => (
          <View key={invoice.id} style={styles.listRow}>
            <Text style={styles.meta}>{invoice.invoiceNumber}</Text>
            <Text style={styles.amount}>{formatCurrency(invoice.items.reduce((sum: number, item: any) => sum + item.total, 0))}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Prescriptions</Text>
        {prescriptions.length ? prescriptions.map((prescription) => (
          <View key={prescription.id} style={styles.prescriptionBlock}>
            <Text style={styles.meta}>{prescription.date.slice(0, 10)}</Text>
            <Text style={styles.meta}>{prescription.notes}</Text>
          </View>
        )) : <Text style={styles.meta}>No prescriptions found.</Text>}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Uploaded Reports</Text>
        {uploadedReports.length ? uploadedReports.map((report: any) => (
          <View key={report.id} style={styles.prescriptionBlock}>
            <Text style={styles.meta}>{report.name}</Text>
            <Text style={styles.meta}>{report.extractionSummary || 'No extraction summary available.'}</Text>
          </View>
        )) : <Text style={styles.meta}>No uploaded reports found.</Text>}
      </View>

      <Pressable style={styles.primaryButton} onPress={() => router.push('/(staff)/more/appointments')}>
        <Text style={styles.primaryButtonText}>Book Appointment</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.base,
  },
  back: {
    color: Colors.primary,
    fontFamily: Typography.fontFamily.semibold,
    marginBottom: Spacing.base,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    ...Shadow.sm,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.size.xl,
    fontFamily: Typography.fontFamily.bold,
    marginBottom: 6,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.bold,
    marginBottom: 10,
  },
  meta: {
    color: Colors.textSecondary,
    lineHeight: 20,
    marginTop: 4,
  },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  amount: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
  },
  prescriptionBlock: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryButtonText: {
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily.bold,
  },
});