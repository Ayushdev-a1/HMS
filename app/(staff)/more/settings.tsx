import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';

export default function SettingsScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>MVP mode</Text>
        <Text style={styles.cardMeta}>AsyncStorage-backed session, mock data, and local role switching are enabled.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: Spacing.base, gap: Spacing.base },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.bold },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, ...Shadow.sm },
  cardTitle: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.semibold },
  cardMeta: { color: Colors.textSecondary, marginTop: 4, lineHeight: 20 },
});