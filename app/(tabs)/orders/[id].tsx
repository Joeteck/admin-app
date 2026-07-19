import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useOrder, useUpdateOrderStatus, useUpdateOrderItems } from '../../../src/hooks/use-orders';
import { OrderStatusPill } from '../../../src/components/StatusPill';
import { Card } from '../../../src/components/Card';
import { Button } from '../../../src/components/Button';
import { colors, spacing, typography } from '../../../src/theme/tokens';
import { NEXT_STATUS, ORDER_STATUS_LABELS, OrderItem } from '../../../src/types/models';

function formatNaira(amount: number): string {
  return `\u20a6${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderQuery = useOrder(id);
  const updateStatus = useUpdateOrderStatus();
  const updateItems = useUpdateOrderItems();

  const [editableItems, setEditableItems] = useState<{ productId: string; name: string; quantity: number; unitPrice: number }[]>([]);
  const [itemsDirty, setItemsDirty] = useState(false);

  useEffect(() => {
    if (orderQuery.data) {
      setEditableItems(
        orderQuery.data.items.map((item: OrderItem) => ({
          productId: item.productId,
          name: item.product.name,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
        })),
      );
      setItemsDirty(false);
    }
  }, [orderQuery.data]);

  if (orderQuery.isLoading || !orderQuery.data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const order = orderQuery.data;
  const canEditItems = order.status === 'NEW' || order.status === 'CONFIRMED';
  const nextStatus = NEXT_STATUS[order.status];
  const editedTotal = editableItems.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

  function adjustQuantity(productId: string, delta: number) {
    setEditableItems((prev) =>
      prev
        .map((i) => (i.productId === productId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i))
        .filter((i) => i.quantity > 0),
    );
    setItemsDirty(true);
  }

  function saveItems() {
    if (editableItems.length === 0) {
      Alert.alert('Cannot save', 'An order must have at least one item. Cancel the order instead if nothing is available.');
      return;
    }
    updateItems.mutate(
      { id: order.id, items: editableItems.map((i) => ({ productId: i.productId, quantity: i.quantity })) },
      {
        onSuccess: () => setItemsDirty(false),
        onError: (err: any) =>
          Alert.alert('Could not save changes', err?.response?.data?.message?.toString() ?? 'Try again'),
      },
    );
  }

  function advanceStatus() {
    if (!nextStatus) return;
    Alert.alert(
      `Move to ${ORDER_STATUS_LABELS[nextStatus]}?`,
      nextStatus === 'DELIVERED' ? 'This will deduct the items from stock.' : undefined,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () =>
            updateStatus.mutate(
              { id: order.id, status: nextStatus },
              {
                onError: (err: any) =>
                  Alert.alert('Could not update status', err?.response?.data?.message?.toString() ?? 'Try again'),
              },
            ),
        },
      ],
    );
  }

  function cancelOrder() {
    Alert.alert('Cancel this order?', 'The customer will be notified.', [
      { text: 'Keep order', style: 'cancel' },
      {
        text: 'Cancel order',
        style: 'destructive',
        onPress: () =>
          updateStatus.mutate(
            { id: order.id, status: 'CANCELLED', cancelReason: 'Cancelled by store' },
            {
              onSuccess: () => router.back(),
              onError: (err: any) =>
                Alert.alert('Could not cancel', err?.response?.data?.message?.toString() ?? 'Try again'),
            },
          ),
      },
    ]);
  }

  const canCancel = order.status !== 'DELIVERED' && order.status !== 'CANCELLED';

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.orderNumber}>{order.orderNumber}</Text>
          <Text style={styles.date}>{new Date(order.createdAt).toLocaleString()}</Text>
        </View>
        <OrderStatusPill status={order.status} />
      </View>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Customer</Text>
        <Text style={styles.bodyText}>{order.address.fullName}</Text>
        <Pressable onPress={() => Linking.openURL(`tel:${order.address.phone}`)}>
          <Text style={styles.link}>{order.address.phone}</Text>
        </Pressable>
        <Text style={styles.bodyText}>{order.address.address}</Text>
        {order.address.landmark ? <Text style={styles.metaText}>Landmark: {order.address.landmark}</Text> : null}
        {order.scheduledFor ? (
          <Text style={styles.metaText}>Scheduled for: {new Date(order.scheduledFor).toLocaleString()}</Text>
        ) : null}
        {order.notes ? <Text style={styles.metaText}>Note: {order.notes}</Text> : null}
      </Card>

      <Card style={styles.section}>
        <View style={styles.itemsHeader}>
          <Text style={styles.sectionTitle}>Items</Text>
          {canEditItems && <Text style={styles.editHint}>Tap +/- to adjust</Text>}
        </View>

        {editableItems.map((item, i) => (
          <View key={item.productId} style={[styles.itemRow, i > 0 && styles.itemRowBorder]}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPrice}>{formatNaira(item.unitPrice)} each</Text>
            </View>

            {canEditItems ? (
              <View style={styles.stepper}>
                <Pressable style={styles.stepperButton} onPress={() => adjustQuantity(item.productId, -1)}>
                  <Ionicons name="remove" size={16} color={colors.textPrimary} />
                </Pressable>
                <Text style={styles.stepperValue}>{item.quantity}</Text>
                <Pressable style={styles.stepperButton} onPress={() => adjustQuantity(item.productId, 1)}>
                  <Ionicons name="add" size={16} color={colors.textPrimary} />
                </Pressable>
              </View>
            ) : (
              <Text style={styles.itemQuantityStatic}>x{item.quantity}</Text>
            )}
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatNaira(canEditItems ? editedTotal : Number(order.total))}</Text>
        </View>

        {canEditItems && itemsDirty && (
          <Button
            label="Save item changes"
            onPress={saveItems}
            loading={updateItems.isPending}
            style={styles.saveItemsButton}
          />
        )}
      </Card>

      <View style={styles.actions}>
        {nextStatus && (
          <Button
            label={`Mark as ${ORDER_STATUS_LABELS[nextStatus]}`}
            onPress={advanceStatus}
            loading={updateStatus.isPending}
          />
        )}
        {canCancel && (
          <Button label="Cancel order" variant="danger" onPress={cancelOrder} loading={updateStatus.isPending} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderNumber: { ...typography.h3, color: colors.textPrimary },
  date: { ...typography.caption, color: colors.textMuted },
  section: { gap: spacing.xs },
  sectionTitle: { ...typography.bodyBold, color: colors.textPrimary, marginBottom: spacing.xs },
  bodyText: { ...typography.body, color: colors.textPrimary },
  metaText: { ...typography.caption, color: colors.textSecondary },
  link: { ...typography.body, color: colors.primary, fontWeight: '600' },
  itemsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  editHint: { ...typography.caption, color: colors.textMuted },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm },
  itemRowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  itemInfo: { flex: 1, marginRight: spacing.md },
  itemName: { ...typography.body, color: colors.textPrimary },
  itemPrice: { ...typography.caption, color: colors.textMuted },
  itemQuantityStatic: { ...typography.bodyBold, color: colors.textPrimary },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepperButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: { ...typography.bodyBold, color: colors.textPrimary, minWidth: 20, textAlign: 'center' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    marginTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: { ...typography.bodyBold, color: colors.textSecondary },
  totalValue: { ...typography.h3, color: colors.textPrimary },
  saveItemsButton: { marginTop: spacing.md },
  actions: { gap: spacing.md },
});
