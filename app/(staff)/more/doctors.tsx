import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useDoctorStore } from '../../../store/doctorStore';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';

export default function DoctorsScreen() {
  const router = useRouter();
  const searchQuery = useDoctorStore((state) => state.searchQuery);
  const setSearchQuery = useDoctorStore((state) => state.setSearchQuery);
  const doctors = useDoctorStore((state) => state.doctors);
  const updateDoctor = useDoctorStore((state) => state.updateDoctor);

  const filteredDoctors = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const matchesQuery =
        !normalizedQuery ||
        doctor.name.toLowerCase().includes(normalizedQuery) ||
        doctor.specialty.toLowerCase().includes(normalizedQuery);

      return matchesQuery;
    });
  }, [doctors, searchQuery]);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Doctors</Text>
      <TextInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search doctors"
        placeholderTextColor={Colors.textTertiary}
        style={styles.input}
      />
      <Pressable style={styles.addButton} onPress={() => router.push('/(staff)/more/doctors/add')}>
        <Text style={styles.addButtonText}>+ Add Doctor</Text>
      </Pressable>
      <FlatList
        data={filteredDoctors.length ? filteredDoctors : doctors}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardMeta}>{item.specialty}</Text>
            <View style={styles.row}>
              <Text style={[styles.badge, item.available ? styles.badgeSuccess : styles.badgeMuted]}>
                {item.available ? 'Available' : 'Unavailable'}
              </Text>
              <Pressable onPress={() => updateDoctor(item.id, { available: !item.available })}>
                <Text style={styles.toggleText}>{item.available ? 'Set unavailable' : 'Set available'}</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: Spacing.base, gap: Spacing.base },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.bold },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: Colors.surface, color: Colors.textPrimary },
  addButton: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingVertical: 12, alignItems: 'center' },
  addButtonText: { color: Colors.textInverse, fontFamily: Typography.fontFamily.bold },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, ...Shadow.sm },
  cardTitle: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.semibold },
  cardMeta: { color: Colors.textSecondary, marginTop: 4, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.full, fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.semibold },
  badgeSuccess: { backgroundColor: Colors.successLight, color: Colors.success },
  badgeMuted: { backgroundColor: Colors.warningLight, color: Colors.warning },
  toggleText: { color: Colors.primary, fontFamily: Typography.fontFamily.semibold, fontSize: Typography.size.xs },
});