import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useDoctorStore } from '../../../../store/doctorStore';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../../utils/constants';

export default function AddDoctorScreen() {
  const router = useRouter();
  const addDoctor = useDoctorStore((state) => state.addDoctor);
  const [name, setName] = useState('Dr. New Doctor');
  const [specialty, setSpecialty] = useState('General Physician');
  const [qualification, setQualification] = useState('MBBS');
  const [consultationFee, setConsultationFee] = useState('500');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: Spacing.xl }}>
      <Text style={styles.title}>Add Doctor</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        <TextInput value={name} onChangeText={setName} style={styles.input} />
        <Text style={styles.label}>Specialty</Text>
        <TextInput value={specialty} onChangeText={setSpecialty} style={styles.input} />
        <Text style={styles.label}>Qualification</Text>
        <TextInput value={qualification} onChangeText={setQualification} style={styles.input} />
        <Text style={styles.label}>Consultation Fee</Text>
        <TextInput value={consultationFee} onChangeText={setConsultationFee} keyboardType="numeric" style={styles.input} />
      </View>
      <Pressable
        style={styles.primaryButton}
        onPress={() => {
          addDoctor({
            id: `D${Date.now().toString().slice(-3)}`,
            name,
            specialty,
            qualification,
            phone: '',
            email: '',
            experience: 5,
            rating: 4.5,
            available: true,
            consultationFee: Number(consultationFee || 0),
            avatarColor: '#1A6FBF',
            schedule: ['Mon', 'Tue', 'Wed'],
          });
          router.back();
        }}
      >
        <Text style={styles.primaryButtonText}>Save Doctor</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: Spacing.base },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.bold, marginBottom: Spacing.base },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, marginBottom: Spacing.base, ...Shadow.sm },
  label: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.semibold, marginTop: 10, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: Colors.surface, color: Colors.textPrimary },
  primaryButton: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center' },
  primaryButtonText: { color: Colors.textInverse, fontFamily: Typography.fontFamily.bold },
});