import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { Colors, DEMO_PATIENT_EMAIL, DEMO_PATIENT_PASSWORD, DEMO_STAFF_EMAIL, DEMO_STAFF_PASSWORD, Radius, Shadow, Spacing, Typography } from '../utils/constants';

const demoCredentials = {
  staff: `${DEMO_STAFF_EMAIL} / ${DEMO_STAFF_PASSWORD}`,
  patient: `${DEMO_PATIENT_EMAIL} / ${DEMO_PATIENT_PASSWORD}`,
};

export default function LoginScreen() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const role = useAuthStore((state) => state.role);
  const [selectedRole, setSelectedRole] = useState<'staff' | 'patient'>(role ?? 'staff');
  const [email, setEmail] = useState(selectedRole === 'staff' ? DEMO_STAFF_EMAIL : DEMO_PATIENT_EMAIL);
  const [password, setPassword] = useState(selectedRole === 'staff' ? DEMO_STAFF_PASSWORD : DEMO_PATIENT_PASSWORD);

  const helperText = useMemo(
    () => (selectedRole === 'staff' ? demoCredentials.staff : demoCredentials.patient),
    [selectedRole]
  );

  const handleRoleChange = (nextRole: 'staff' | 'patient') => {
    setSelectedRole(nextRole);
    setEmail(nextRole === 'staff' ? DEMO_STAFF_EMAIL : DEMO_PATIENT_EMAIL);
    setPassword(nextRole === 'staff' ? DEMO_STAFF_PASSWORD : DEMO_PATIENT_PASSWORD);
  };

  const handleLogin = async () => {
    const success = await login(email.trim(), password.trim(), selectedRole);
    if (success) {
      router.replace(selectedRole === 'staff' ? '/(staff)/dashboard' : '/(patient)/home');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.heroCard}>
        <Text style={styles.kicker}>MediCare HMS</Text>
        <Text style={styles.title}>Hospital operations in one mobile workspace.</Text>
        <Text style={styles.subtitle}>Role-based access for staff and patients with local mock data and session persistence.</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.segmentedControl}>
          {(['staff', 'patient'] as const).map((item) => (
            <Pressable
              key={item}
              onPress={() => handleRoleChange(item)}
              style={[styles.segment, selectedRole === item && styles.segmentActive]}
            >
              <Text style={[styles.segmentLabel, selectedRole === item && styles.segmentLabelActive]}>
                {item === 'staff' ? 'Staff' : 'Patient'}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="Enter email"
          placeholderTextColor={Colors.textTertiary}
          style={styles.input}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Enter password"
          placeholderTextColor={Colors.textTertiary}
          style={styles.input}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable onPress={handleLogin} disabled={isLoading} style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
          {isLoading ? <ActivityIndicator color={Colors.textInverse} /> : <Text style={styles.buttonText}>Sign In</Text>}
        </Pressable>

        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>Demo credentials</Text>
          <Text style={styles.demoText}>{helperText}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.base,
    justifyContent: 'center',
    gap: Spacing.base,
  },
  heroCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    ...Shadow.md,
  },
  kicker: {
    color: Colors.primary,
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.semibold,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.size['2xl'],
    fontFamily: Typography.fontFamily.bold,
    lineHeight: 36,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    fontSize: Typography.size.base,
    lineHeight: 22,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    ...Shadow.md,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    padding: 4,
    marginBottom: Spacing.base,
  },
  segment: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: Colors.surface,
  },
  segmentLabel: {
    color: Colors.textSecondary,
    fontFamily: Typography.fontFamily.semibold,
  },
  segmentLabelActive: {
    color: Colors.primary,
  },
  label: {
    color: Colors.textPrimary,
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.semibold,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: Spacing.base,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
  },
  error: {
    color: Colors.danger,
    marginBottom: Spacing.base,
    fontFamily: Typography.fontFamily.medium,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.92,
  },
  buttonText: {
    color: Colors.textInverse,
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size.base,
  },
  demoBox: {
    marginTop: Spacing.base,
    padding: Spacing.base,
    borderRadius: Radius.md,
    backgroundColor: Colors.background,
  },
  demoTitle: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
    marginBottom: 6,
  },
  demoText: {
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});