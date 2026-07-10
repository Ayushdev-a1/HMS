import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../../../store/authStore';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';

export default function MoreScreen() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);

  const items = [
    { label: 'Doctors', icon: 'doctor', href: '/(staff)/more/doctors' },
    { label: 'Appointments', icon: 'calendar-month', href: '/(staff)/more/appointments' },
    { label: 'Settings', icon: 'cog-outline', href: '/(staff)/more/settings' },
  ] as const;

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>More</Text>
      {items.map((item) => (
        <Pressable key={item.label} style={styles.card} onPress={() => router.push(item.href)}>
          <View style={styles.row}>
            <MaterialCommunityIcons name={item.icon} size={22} color={Colors.primary} />
            <Text style={styles.cardTitle}>{item.label}</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textTertiary} />
        </Pressable>
      ))}

      <Pressable
        style={[styles.card, styles.logoutCard]}
        onPress={async () => {
          await logout();
          router.replace('/login');
        }}
      >
        <View style={styles.row}>
          <MaterialCommunityIcons name="logout" size={22} color={Colors.danger} />
          <Text style={[styles.cardTitle, styles.logoutText]}>Logout</Text>
        </View>
      </Pressable>
    </View>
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...Shadow.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
  },
  logoutCard: {
    borderWidth: 1,
    borderColor: Colors.dangerLight,
  },
  logoutText: {
    color: Colors.danger,
  },
});