import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useInventoryStore } from '../../../store/inventoryStore';
import { formatCurrency } from '../../../utils/formatters';
import { Colors, LOW_STOCK_THRESHOLD, Radius, Shadow, Spacing, Typography } from '../../../utils/constants';
import { Card, PrimaryButton } from '../../../utils/ui';

export default function InventoryScreen() {
  const router = useRouter();
  const medicines = useInventoryStore((state) => state.medicines);
  const searchQuery = useInventoryStore((state) => state.searchQuery);
  const filter = useInventoryStore((state) => state.filter);
  const setFilter = useInventoryStore((state) => state.setFilter);

  const filteredMedicines = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return medicines.filter((medicine) => {
      const matchesQuery =
        !normalizedQuery ||
        medicine.name.toLowerCase().includes(normalizedQuery) ||
        medicine.category.toLowerCase().includes(normalizedQuery) ||
        medicine.batchNumber.toLowerCase().includes(normalizedQuery);
      const isLowStock = medicine.stock <= Math.max(medicine.minStock, LOW_STOCK_THRESHOLD);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'low_stock' && isLowStock) ||
        (filter === 'prescription' && medicine.requiresPrescription) ||
        (filter === 'overdue' && new Date(medicine.expiryDate).getTime() < Date.now());

      return matchesQuery && matchesFilter;
    });
  }, [filter, medicines, searchQuery]);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Inventory</Text>
      <View style={styles.filters}>
        {(['all', 'low_stock', 'prescription', 'overdue'] as const).map((option) => (
          <Text key={option} onPress={() => setFilter(option)} style={styles.filter}>
            {option.replace('_', ' ').toUpperCase()}
          </Text>
        ))}
      </View>
      <PrimaryButton label="Add Medicine" onPress={() => router.push('/(staff)/inventory/add')} style={styles.addButton} />
      <FlatList
        data={filteredMedicines}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => {
          const lowStock = item.stock <= Math.max(item.minStock, LOW_STOCK_THRESHOLD);

          return (
            <Card style={styles.card}>
              <Pressable style={{ flex: 1 }} onPress={() => router.push(`/(staff)/inventory/${item.id}`)}>
              <View style={styles.row}>
                <View>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                  <Text style={styles.cardMeta}>{item.category} • {item.manufacturer}</Text>
                </View>
                <Text style={[styles.badge, lowStock ? styles.badgeDanger : styles.badgeSuccess]}>
                  {item.stock} in stock
                </Text>
              </View>
              <View style={styles.footerRow}>
                <Text style={styles.cardMeta}>Expires {item.expiryDate}</Text>
                <Text style={styles.amount}>{formatCurrency(item.unitPrice)}</Text>
              </View>
              </Pressable>
            </Card>
          );
        }}
      />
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
  filters: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filter: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.size.xs,
  },
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addButtonText: { color: Colors.textInverse, fontFamily: Typography.fontFamily.bold },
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
  footerRow: {
    marginTop: 12,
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
  amount: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.bold,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.semibold,
  },
  badgeSuccess: {
    backgroundColor: Colors.successLight,
    color: Colors.success,
  },
  badgeDanger: {
    backgroundColor: Colors.dangerLight,
    color: Colors.danger,
  },
});