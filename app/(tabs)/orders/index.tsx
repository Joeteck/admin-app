import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useOrders } from '../../../src/hooks/use-orders';
import { OrderStatusPill } from '../../../src/components/StatusPill';
import { EmptyState } from '../../../src/components/EmptyState';
import { colors, spacing, typography } from '../../../src/theme/tokens';
import { Order, OrderStatus } from '../../../src/types/models';

const FILTERS: { label: string; status?: OrderStatus }[] = [
  { label: 'All' },
  { label: 'New', status: 'NEW' },
  { label: 'Confirmed', status: 'CONFIRMED' },
  { label: 'Packing', status: 'PACKING' },
  { label: 'Out for delivery', status: 'OUT_FOR_DELIVERY' },
  { label: 'Delivered', status: 'DELIVERED' },
  { label: 'Cancelled', status: 'CANCELLED' },
];

function formatNaira(amount: number): string {
  return `\u20a6${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

export default function OrdersListScreen() {
  const [activeFilter, setActiveFilter] = useState<OrderStatus | undefined>(undefined);
  const ordersQuery = useOrders(activeFilter);
  const orders = ordersQuery.data?.items ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.filterRow}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTERS}
          keyExtractor={(f) => f.label}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => {
            const isActive = item.status === activeFilter;
            return (
              <Pressable
                onPress={() => setActiveFilter(item.status)}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={styles.listContent}
        refreshing={ordersQuery.isFetching}
        onRefresh={() => ordersQuery.refetch()}
        ListEmptyComponent={
          <EmptyState title="No orders here" subtitle="New orders will show up as customers place them." />
        }
        renderItem={({ item }: { item: Order }) => (
          <Pressable style={styles.orderCard} onPress={() => router.push(`/orders/${item.id}`)}>
            <View style={styles.orderCardTop}>
              <Text style={styles.orderNumber}>{item.orderNumber}</Text>
              <OrderStatusPill status={item.status} />
            </View>
            <Text style={styles.customerName}>{item.address.fullName} \u00b7 {item.address.phone}</Text>
            <View style={styles.orderCardBottom}>
              <Text style={styles.itemCount}>{item.items.length} item{item.items.length === 1 ? '' : 's'}</Text>
              <Text style={styles.orderTotal}>{formatNaira(Number(item.total))}</Text>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  filterRow: { borderBottomWidth: 1, borderBottomColor: colors.border },
  filterList: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.sm },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
  },
  filterChipActive: { backgroundColor: colors.primary },
  filterChipText: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  filterChipTextActive: { color: colors.textOnPrimary },
  listContent: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  orderCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  orderCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderNumber: { ...typography.bodyBold, color: colors.textPrimary },
  customerName: { ...typography.caption, color: colors.textSecondary },
  orderCardBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
  itemCount: { ...typography.caption, color: colors.textMuted },
  orderTotal: { ...typography.bodyBold, color: colors.textPrimary },
});
