import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/tokens';
import { OrderStatus, ORDER_STATUS_LABELS, Availability } from '../types/models';

const ORDER_STATUS_COLORS: Record<OrderStatus, { bg: string; fg: string }> = {
  NEW: { bg: colors.primaryLight, fg: colors.primaryDark },
  CONFIRMED: { bg: colors.infoLight, fg: colors.info },
  PACKING: { bg: colors.warningLight, fg: colors.warning },
  READY: { bg: colors.warningLight, fg: colors.warning },
  OUT_FOR_DELIVERY: { bg: colors.infoLight, fg: colors.info },
  DELIVERED: { bg: colors.successLight, fg: colors.success },
  CANCELLED: { bg: colors.dangerLight, fg: colors.danger },
};

export function OrderStatusPill({ status }: { status: OrderStatus }) {
  const { bg, fg } = ORDER_STATUS_COLORS[status];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: fg }]}>{ORDER_STATUS_LABELS[status]}</Text>
    </View>
  );
}

const AVAILABILITY_LABELS: Record<Availability, string> = {
  IN_STOCK: 'In Stock',
  LOW_STOCK: 'Low Stock',
  OUT_OF_STOCK: 'Out of Stock',
};

const AVAILABILITY_COLORS: Record<Availability, { bg: string; fg: string }> = {
  IN_STOCK: { bg: colors.successLight, fg: colors.success },
  LOW_STOCK: { bg: colors.warningLight, fg: colors.warning },
  OUT_OF_STOCK: { bg: colors.dangerLight, fg: colors.danger },
};

export function AvailabilityPill({ availability }: { availability: Availability }) {
  const { bg, fg } = AVAILABILITY_COLORS[availability];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: fg }]}>{AVAILABILITY_LABELS[availability]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  label: {
    ...typography.label,
  },
});
