import { useMemo } from 'react';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppointmentStore } from '../../../store/appointmentStore';
import { usePatientStore } from '../../../store/patientStore';
import { useDoctorStore } from '../../../store/doctorStore';
import { formatDateTime } from '../../../utils/formatters';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';

export default function StaffAppointmentsScreen() {
  const [patientId, setPatientId] = useState('P001');
  const [doctorId, setDoctorId] = useState('D001');
  const [notes, setNotes] = useState('Follow-up visit');
  const appointments = useAppointmentStore((state) => state.appointments);
  const patientLookup = usePatientStore((state) => state.getPatient);
  const doctorLookup = useDoctorStore((state) => state.getDoctor);
  const addAppointment = useAppointmentStore((state) => state.addAppointment);

  const filteredAppointments = useMemo(() => appointments, [appointments]);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Appointments</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Schedule appointment</Text>
        <TextInput value={patientId} onChangeText={setPatientId} placeholder="Patient ID" placeholderTextColor={Colors.textTertiary} style={styles.input} />
        <TextInput value={doctorId} onChangeText={setDoctorId} placeholder="Doctor ID" placeholderTextColor={Colors.textTertiary} style={styles.input} />
        <TextInput value={notes} onChangeText={setNotes} placeholder="Notes" placeholderTextColor={Colors.textTertiary} style={styles.input} />
        <Pressable
          style={styles.primaryButton}
          onPress={() =>
            addAppointment({
              id: `APT-${Date.now()}`,
              patientId,
              doctorId,
              date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              type: 'consultation',
              status: 'scheduled',
              notes,
              reminderSent: false,
            })
          }
        >
          <Text style={styles.primaryButtonText}>Add Appointment</Text>
        </Pressable>
      </View>
      <FlatList
        data={filteredAppointments}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{formatDateTime(item.date)}</Text>
            <Text style={styles.cardMeta}>{patientLookup(item.patientId)?.name || item.patientId} with {doctorLookup(item.doctorId)?.name || item.doctorId}</Text>
            <Text style={styles.cardMeta}>{item.notes}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: Spacing.base, gap: Spacing.base },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.bold },
  sectionTitle: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.bold, marginBottom: 10 },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, ...Shadow.sm },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: Colors.surface, color: Colors.textPrimary, marginBottom: 10 },
  primaryButton: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingVertical: 12, alignItems: 'center' },
  primaryButtonText: { color: Colors.textInverse, fontFamily: Typography.fontFamily.bold },
  cardTitle: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.semibold },
  cardMeta: { color: Colors.textSecondary, marginTop: 4, lineHeight: 20 },
});