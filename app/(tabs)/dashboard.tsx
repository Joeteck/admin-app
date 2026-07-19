import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ScreenContainer';
import { Card } from '../../src/components/Card';
import { useOrders } from '../../src/hooks/use-orders';
import { useLowStockProducts } from '../../src/hooks/use-products';
import { colors, spacing, typography } from '../../src/theme/tokens';
import { useAuth } from '../../src/lib/auth-context';

function formatNaira(amount: number): string {
  return `\u20a6${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

export default function DashboardScreen() {
  const { user } = useAuth();
  const ordersQuery = useOrders();
  const lowStockQuery = useLowStockProducts();

  const orders = ordersQuery.data?.items ?? [];
  const today = new Date().toDateString();

  const ordersToday = orders.filter((o) => new Date(o.createdAt).toDateString() === today).length;
  const pending = orders.filter((o) => o.status === 'NEW').length;
  const packing = orders.filter((o) => o.status === 'PACKING' || o.status === 'CONFIRMED').length;
  const outForDelivery = orders.filter((o) => o.status === 'OUT_FOR_DELIVERY').length;
  const revenueToday = orders
    .filter((o) => new Date(o.createdAt).toDateString() === today && o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.total), 0);

  const lowStock = lowStockQuery.data ?? [];

  const isRefreshing = ordersQuery.isFetching || lowStockQuery.isFetching;

  function refresh() {
    ordersQuery.refetch();
    lowStockQuery.refetch();
  }

  return (
    <ScreenContainer scroll refreshing={isRefreshing} onRefresh={refresh}>
      <Text style={styles.greeting}>Hi{user?.name ? `, ${user.name}` : ''} 👋</Text>
      <Text style={styles.subheading}>Here&apos;s what&apos;s happening today</Text>

      <View style={styles.statsGrid}>
        <StatCard label="Orders today" value={String(ordersToday)} icon="today-outline" />
        <StatCard label="Revenue today" value={formatNaira(revenueToday)} icon="cash-outline" />
        <StatCard label="Pending" value={String(pending)} icon="time-outline" accent />
        <StatCard label="Packing" value={String(packing)} icon="cube-outline" />
        <StatCard label="Out for delivery" value={String(outForDelivery)} icon="bicycle-outline" />
        <StatCard label="Low stock" value={String(lowStock.length)} icon="alert-circle-outline" danger={lowStock.length > 0} />
      </View>

      {lowStock.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Needs restocking</Text>
          <Card>
            {lowStock.slice(0, 5).map((product, i) => (
              <View key={product.id} style={[styles.stockRow, i > 0 && styles.stockRowBorder]}>
                <Text style={styles.stockName} numberOfLines={1}>{product.name}</Text>
                <Text style={[styles.stockQty, product.availability === 'OUT_OF_STOCK' && styles.stockQtyDanger]}>
                  {product.stock} {product.unit}
                </Text>
              </View>
            ))}
          </Card>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent orders</Text>
        <Card>
          {orders.slice(0, 5).map((order, i) => (
            <Pressable
              key={order.id}
              style={[styles.orderRow, i > 0 && styles.stockRowBorder]}
              onPress={() => router.push(`/orders/${order.id}` as never)}
            >
              <View>
                <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                <Text style={styles.orderMeta}>{order.status.replace(/_/g, ' ')}</Text>
              </View>
              <Text style={styles.orderTotal}>{formatNaira(Number(order.total))}</Text>
            </Pressable>
          ))}
          {orders.length === 0 && <Text style={styles.emptyText}>No orders yet</Text>}
        </Card>
      </View>
    </ScreenContainer>
  );
}

function StatCard({
  label,
  value,
  icon,
  accent,
  danger,
}: {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent?: boolean;
  danger?: boolean;
}) {
  return (
    <Card style={styles.statCard}>
      <Ionicons
        name={icon}
        size={20}
        color={danger ? colors.danger : accent ? colors.primary : colors.textSecondary}
      />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  greeting: { ...typography.h2, color: colors.textPrimary },
  subheading: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statCard: { width: '47%', gap: spacing.xs },
  statValue: { ...typography.h2, color: colors.textPrimary },
  statLabel: { ...typography.caption, color: colors.textSecondary },
  section: { marginTop: spacing.xl, gap: spacing.sm },
  sectionTitle: { ...typography.h3, color: colors.textPrimary },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm },
  stockRowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  stockName: { ...typography.body, color: colors.textPrimary, flex: 1, marginRight: spacing.md },
  stockQty: { ...typography.bodyBold, color: colors.warning },
  stockQtyDanger: { color: colors.danger },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm },
  orderNumber: { ...typography.bodyBold, color: colors.textPrimary },
  orderMeta: { ...typography.caption, color: colors.textMuted, textTransform: 'capitalize' },
  orderTotal: { ...typography.bodyBold, color: colors.textPrimary },
  emptyText: { ...typography.body, color: colors.textMuted, paddingVertical: spacing.md, textAlign: 'center' },
});
