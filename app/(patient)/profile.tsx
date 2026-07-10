import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { MOCK_PRESCRIPTIONS } from '../../data/mockData';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../utils/constants';

export default function PatientProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const prescriptions = MOCK_PRESCRIPTIONS.filter((prescription) => prescription.patientId === (user?.patientId || 'P002'));

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{user?.name || 'Patient'}</Text>
        <Text style={styles.cardMeta}>{user?.email || ''}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Prescriptions</Text>
        {prescriptions.map((prescription) => (
          <View key={prescription.id} style={styles.prescription}>
            <Text style={styles.cardMeta}>{prescription.date.slice(0, 10)}</Text>
            <Text style={styles.cardMeta}>{prescription.notes}</Text>
          </View>
        ))}
      </View>

      <Pressable
        style={[styles.card, styles.logoutCard]}
        onPress={async () => {
          await logout();
          router.replace('/login');
        }}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: Spacing.base, gap: Spacing.base },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.bold },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, ...Shadow.sm },
  cardTitle: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.semibold },
  cardMeta: { color: Colors.textSecondary, marginTop: 4, lineHeight: 20 },
  prescription: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.border },
  logoutCard: { alignItems: 'center', borderWidth: 1, borderColor: Colors.dangerLight },
  logoutText: { color: Colors.danger, fontFamily: Typography.fontFamily.semibold },
});