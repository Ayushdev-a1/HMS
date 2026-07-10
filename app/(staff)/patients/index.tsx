import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePatientStore } from '../../../store/patientStore';
import { Colors, LOW_STOCK_THRESHOLD, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';
import { Card, PrimaryButton } from '../../../utils/ui';

export default function StaffPatientsScreen() {
  const router = useRouter();
  const searchQuery = usePatientStore((state) => state.searchQuery);
  const setSearchQuery = usePatientStore((state) => state.setSearchQuery);
  const filter = usePatientStore((state) => state.filter);
  const setFilter = usePatientStore((state) => state.setFilter);
  const patients = usePatientStore((state) => state.patients);

  const filteredPatients = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return patients.filter((patient) => {
      const matchesQuery =
        !normalizedQuery ||
        patient.name.toLowerCase().includes(normalizedQuery) ||
        patient.id.toLowerCase().includes(normalizedQuery) ||
        patient.conditions.some((condition: string) => condition.toLowerCase().includes(normalizedQuery));
      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && patient.status === 'active') ||
        (filter === 'discharged' && patient.status === 'discharged');

      return matchesQuery && matchesFilter;
    });
  }, [filter, patients, searchQuery]);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Patients</Text>
      <TextInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search patients"
        placeholderTextColor={Colors.textTertiary}
        style={styles.input}
      />

      <View style={styles.chips}>
        {(['all', 'active', 'discharged'] as const).map((option) => (
          <Chip key={option} active={filter === option} label={option} onPress={() => setFilter(option)} />
        ))}
      </View>

      <FlatList
        data={filteredPatients}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => {
          const isActive = item.status === 'active';
          return (
            <Pressable style={styles.card} onPress={() => router.push(`/(staff)/patients/${item.id}`)}>
              <View style={styles.row}>
                <View>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                  <Text style={styles.cardMeta}>
                    {item.id} • {item.age} yrs • Last visit {item.lastVisit.slice(0, 10)}
                  </Text>
                </View>
                <Text style={[styles.badge, isActive ? styles.badgeActive : styles.badgeMuted]}>{item.status}</Text>
              </View>
              {item.conditions?.length ? (
                <Text style={styles.tags}>Conditions: {item.conditions.join(', ')}</Text>
              ) : null}
              {item.allergies?.length ? (
                <Text style={styles.tags}>Allergies: {item.allergies.join(', ')}</Text>
              ) : null}
            </Pressable>
          );
        }}
      />

      <PrimaryButton
        label="Add Patient"
        onPress={() => router.push('/(staff)/patients/add')}
        style={styles.fab}
      />
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Text onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      {label.toUpperCase()}
    </Text>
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
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: Colors.surface,
    color: Colors.textPrimary,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: Colors.textSecondary,
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.semibold,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    color: Colors.textInverse,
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
  cardTitle: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
  },
  cardMeta: {
    color: Colors.textSecondary,
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    textTransform: 'capitalize',
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.semibold,
  },
  badgeActive: {
    backgroundColor: Colors.successLight,
    color: Colors.success,
  },
  badgeMuted: {
    backgroundColor: Colors.warningLight,
    color: Colors.warning,
  },
  tags: {
    color: Colors.textSecondary,
    marginTop: 10,
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    right: Spacing.base,
    bottom: Spacing.base,
    width: 140,
    shadowColor: '#000',
  },
});