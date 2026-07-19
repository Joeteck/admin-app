import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useProducts } from '../../../src/hooks/use-products';
import { TextField } from '../../../src/components/TextField';
import { AvailabilityPill } from '../../../src/components/StatusPill';
import { EmptyState } from '../../../src/components/EmptyState';
import { colors, spacing, typography } from '../../../src/theme/tokens';
import { Product } from '../../../src/types/models';

function formatNaira(amount: number): string {
  return `\u20a6${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

export default function InventoryScreen() {
  const [search, setSearch] = useState('');
  const productsQuery = useProducts({ search: search.trim() || undefined });
  const products = productsQuery.data?.items ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.toolbar}>
        <View style={styles.searchWrap}>
          <TextField placeholder="Search products" value={search} onChangeText={setSearch} />
        </View>
        <Pressable style={styles.addButton} onPress={() => router.push('/products/new')}>
          <Ionicons name="add" size={24} color={colors.textOnPrimary} />
        </Pressable>
      </View>

      <FlatList
        data={products}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.listContent}
        refreshing={productsQuery.isFetching}
        onRefresh={() => productsQuery.refetch()}
        ListEmptyComponent={<EmptyState title="No products found" subtitle="Add your first product to get started." />}
        renderItem={({ item }: { item: Product }) => (
          <Pressable style={styles.row} onPress={() => router.push(`/products/${item.id}`)}>
            <View style={styles.rowInfo}>
              <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.meta}>
                {formatNaira(Number(item.price))} / {item.unit} \u00b7 {item.stock} in stock
              </Text>
            </View>
            <AvailabilityPill availability={item.availability} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.lg,
    paddingBottom: spacing.sm,
  },
  searchWrap: { flex: 1 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: { padding: spacing.lg, paddingTop: spacing.sm, flexGrow: 1 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowInfo: { flex: 1, marginRight: spacing.md },
  name: { ...typography.bodyBold, color: colors.textPrimary },
  meta: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
});
