import { useMemo } from 'react';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useAppointmentStore } from '../../store/appointmentStore';
import { useDoctorStore } from '../../store/doctorStore';
import { formatDateTime } from '../../utils/formatters';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../utils/constants';

export default function PatientAppointmentsScreen() {
  const [notes, setNotes] = useState('New appointment request');
  const user = useAuthStore((state) => state.user);
  const patientId = user?.patientId || 'P002';
  const appointments = useAppointmentStore((state) => state.appointments);
  const doctorLookup = useDoctorStore((state) => state.getDoctor);
  const addAppointment = useAppointmentStore((state) => state.addAppointment);

  const patientAppointments = useMemo(
    () => appointments.filter((appointment) => appointment.patientId === patientId),
    [appointments, patientId]
  );

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>My appointments</Text>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Book appointment</Text>
        <TextInput value={notes} onChangeText={setNotes} placeholder="Notes" placeholderTextColor={Colors.textTertiary} style={styles.input} />
        <Pressable
          style={styles.primaryButton}
          onPress={() =>
            addAppointment({
              id: `APT-${Date.now()}`,
              patientId: user?.patientId || 'P002',
              doctorId: 'D002',
              date: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
              type: 'consultation',
              status: 'scheduled',
              notes,
              reminderSent: false,
            })
          }
        >
          <Text style={styles.primaryButtonText}>Book Appointment</Text>
        </Pressable>
      </View>
      <FlatList
        data={patientAppointments}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{formatDateTime(item.date)}</Text>
            <Text style={styles.cardMeta}>{doctorLookup(item.doctorId)?.name || item.doctorId}</Text>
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