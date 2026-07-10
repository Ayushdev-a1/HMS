import { Redirect } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { Colors } from '../utils/constants';

export default function Index() {
  const role = useAuthStore((state) => state.role);
  const isLoading = useAuthStore((state) => state.isLoading);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (role === 'staff') {
    return <Redirect href="/(staff)/dashboard" />;
  }

  if (role === 'patient') {
    return <Redirect href="/(patient)/home" />;
  }

  return <Redirect href="/login" />;
}