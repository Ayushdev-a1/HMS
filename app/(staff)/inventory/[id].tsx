import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useInventoryStore } from '../../../store/inventoryStore';
import { formatCurrency } from '../../../utils/formatters';
import { Colors, LOW_STOCK_THRESHOLD, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';

export default function MedicineDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const medicine = useInventoryStore((state) => state.getMedicine(id));
  const updateMedicine = useInventoryStore((state) => state.updateMedicine);
  const [stock, setStock] = useState(String(medicine?.stock ?? ''));
  const [price, setPrice] = useState(String(medicine?.unitPrice ?? ''));

  if (!medicine) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Medicine not found</Text>
      </View>
    );
  }

  const isLowStock = Number(stock) <= Math.max(medicine.minStock, LOW_STOCK_THRESHOLD);

  const handleSave = () => {
    if (Number.isNaN(Number(stock)) || Number.isNaN(Number(price))) {
      Alert.alert('Enter valid numeric values');
      return;
    }

    updateMedicine(medicine.id, { stock: Number(stock), unitPrice: Number(price) });
    router.back();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: Spacing.xl }}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>Back</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.title}>{medicine.name}</Text>
        <Text style={styles.meta}>{medicine.category} • {medicine.manufacturer}</Text>
        <Text style={[styles.badge, isLowStock ? styles.badgeDanger : styles.badgeSuccess]}>
          {isLowStock ? 'Low stock' : 'Stock healthy'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Edit inventory</Text>
        <Text style={styles.label}>Stock</Text>
        <TextInput value={stock} onChangeText={setStock} keyboardType="numeric" style={styles.input} />
        <Text style={styles.label}>Unit price</Text>
        <TextInput value={price} onChangeText={setPrice} keyboardType="numeric" style={styles.input} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Details</Text>
        <Text style={styles.meta}>Batch: {medicine.batchNumber}</Text>
        <Text style={styles.meta}>Expiry: {medicine.expiryDate}</Text>
        <Text style={styles.meta}>MRP: {formatCurrency(medicine.mrp)}</Text>
        <Text style={styles.meta}>Prescription required: {medicine.requiresPrescription ? 'Yes' : 'No'}</Text>
      </View>

      <Pressable style={styles.primaryButton} onPress={handleSave}>
        <Text style={styles.primaryButtonText}>Save Medicine</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: Spacing.base },
  back: { color: Colors.primary, fontFamily: Typography.fontFamily.semibold, marginBottom: Spacing.base },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, marginBottom: Spacing.base, ...Shadow.sm },
  title: { color: Colors.textPrimary, fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.bold },
  sectionTitle: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.bold, marginBottom: 10 },
  meta: { color: Colors.textSecondary, lineHeight: 20, marginTop: 4 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.full, marginTop: 10, fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.semibold },
  badgeSuccess: { backgroundColor: Colors.successLight, color: Colors.success },
  badgeDanger: { backgroundColor: Colors.dangerLight, color: Colors.danger },
  label: { color: Colors.textPrimary, fontFamily: Typography.fontFamily.semibold, marginTop: 10, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12, color: Colors.textPrimary, backgroundColor: Colors.surface },
  primaryButton: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingVertical: 14, alignItems: 'center' },
  primaryButtonText: { color: Colors.textInverse, fontFamily: Typography.fontFamily.bold },
});