import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useInventoryStore } from '../../../store/inventoryStore';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';

export default function AddMedicineScreen() {
  const router = useRouter();
  const addMedicine = useInventoryStore((state) => state.addMedicine);
  const [name, setName] = useState('New Medicine');
  const [category, setCategory] = useState('General');
  const [manufacturer, setManufacturer] = useState('');
  const [stock, setStock] = useState('100');
  const [unitPrice, setUnitPrice] = useState('10');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: Spacing.xl }}>
      <Text style={styles.title}>Add Medicine</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        <TextInput value={name} onChangeText={setName} style={styles.input} />
        <Text style={styles.label}>Category</Text>
        <TextInput value={category} onChangeText={setCategory} style={styles.input} />
        <Text style={styles.label}>Manufacturer</Text>
        <TextInput value={manufacturer} onChangeText={setManufacturer} style={styles.input} />
        <Text style={styles.label}>Stock</Text>
        <TextInput value={stock} onChangeText={setStock} keyboardType="numeric" style={styles.input} />
        <Text style={styles.label}>Unit Price</Text>
        <TextInput value={unitPrice} onChangeText={setUnitPrice} keyboardType="numeric" style={styles.input} />
      </View>
      <Pressable
        style={styles.primaryButton}
        onPress={() => {
          addMedicine({
            id: `M${Date.now().toString().slice(-3)}`,
            name,
            category,
            manufacturer,
            stock: Number(stock || 0),
            minStock: 20,
            unitPrice: Number(unitPrice || 0),
            mrp: Number(unitPrice || 0) * 1.25,
            unit: 'Tablet',
            expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
            batchNumber: `BATCH-${Date.now().toString().slice(-4)}`,
            requiresPrescription: true,
          });
          router.back();
        }}
      >
        <Text style={styles.primaryButtonText}>Save Medicine</Text>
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