import React, { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePurchases, useCreatePurchase } from '../../src/hooks/use-purchases';
import { useSuppliers, useCreateSupplier } from '../../src/hooks/use-suppliers';
import { useProducts } from '../../src/hooks/use-products';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { TextField } from '../../src/components/TextField';
import { EmptyState } from '../../src/components/EmptyState';
import { colors, radius, spacing, typography } from '../../src/theme/tokens';
import { Purchase } from '../../src/types/models';

function formatNaira(amount: number): string {
  return `\u20a6${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

export default function PurchasesScreen() {
  const purchasesQuery = usePurchases();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.toolbar}>
        <Text style={styles.title}>Purchase history</Text>
        <Pressable style={styles.addButton} onPress={() => setModalOpen(true)}>
          <Ionicons name="add" size={22} color={colors.textOnPrimary} />
          <Text style={styles.addButtonText}>Log purchase</Text>
        </Pressable>
      </View>

      <FlatList
        data={purchasesQuery.data ?? []}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.listContent}
        refreshing={purchasesQuery.isFetching}
        onRefresh={() => purchasesQuery.refetch()}
        ListEmptyComponent={<EmptyState title="No purchases logged yet" subtitle="Log a restock to feed it into your inventory." />}
        renderItem={({ item }: { item: Purchase }) => (
          <Card style={styles.purchaseCard}>
            <View style={styles.purchaseRow}>
              <Text style={styles.productName}>{item.product?.name ?? 'Product'}</Text>
              <Text style={styles.cost}>{formatNaira(Number(item.cost))}</Text>
            </View>
            <Text style={styles.meta}>
              {item.quantity} units \u00b7 {item.supplier?.name ?? 'Supplier'} \u00b7 {new Date(item.date).toLocaleDateString()}
            </Text>
          </Card>
        )}
      />

      <LogPurchaseModal visible={modalOpen} onClose={() => setModalOpen(false)} />
    </SafeAreaView>
  );
}

function LogPurchaseModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const suppliersQuery = useSuppliers();
  const productsQuery = useProducts();
  const createPurchase = useCreatePurchase();
  const createSupplier = useCreateSupplier();

  const [supplierId, setSupplierId] = useState('');
  const [newSupplierName, setNewSupplierName] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [cost, setCost] = useState('');
  const [error, setError] = useState<string | null>(null);

  function resetAndClose() {
    setSupplierId('');
    setNewSupplierName('');
    setProductId('');
    setQuantity('');
    setCost('');
    setError(null);
    onClose();
  }

  async function handleAddSupplier() {
    if (!newSupplierName.trim()) return;
    const supplier = await createSupplier.mutateAsync({ name: newSupplierName.trim() });
    setSupplierId(supplier.id);
    setNewSupplierName('');
  }

  function handleSubmit() {
    setError(null);
    if (!supplierId) {
      setError('Choose or add a supplier');
      return;
    }
    if (!productId) {
      setError('Choose a product');
      return;
    }
    const qty = Number(quantity);
    const costValue = Number(cost);
    if (!qty || qty <= 0) {
      setError('Enter a valid quantity');
      return;
    }
    if (!costValue || costValue <= 0) {
      setError('Enter a valid total cost');
      return;
    }

    createPurchase.mutate(
      { supplierId, productId, quantity: qty, cost: costValue },
      {
        onSuccess: resetAndClose,
        onError: (err: any) => setError(err?.response?.data?.message?.toString() ?? 'Could not log purchase'),
      },
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={resetAndClose}>
      <SafeAreaView style={styles.modalSafe}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Log a purchase</Text>
          <Pressable onPress={resetAndClose}>
            <Ionicons name="close" size={24} color={colors.textPrimary} />
          </Pressable>
        </View>

        <View style={styles.modalBody}>
          <Text style={styles.label}>Supplier</Text>
          <View style={styles.chipRow}>
            {(suppliersQuery.data ?? []).map((s) => (
              <Pressable
                key={s.id}
                onPress={() => setSupplierId(s.id)}
                style={[styles.chip, supplierId === s.id && styles.chipActive]}
              >
                <Text style={[styles.chipText, supplierId === s.id && styles.chipTextActive]}>{s.name}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.inlineAdd}>
            <View style={styles.inlineAddInput}>
              <TextField placeholder="New supplier name" value={newSupplierName} onChangeText={setNewSupplierName} />
            </View>
            <Button label="Add" variant="secondary" onPress={handleAddSupplier} loading={createSupplier.isPending} />
          </View>

          <Text style={styles.label}>Product</Text>
          <View style={styles.chipRow}>
            {(productsQuery.data?.items ?? []).map((p) => (
              <Pressable
                key={p.id}
                onPress={() => setProductId(p.id)}
                style={[styles.chip, productId === p.id && styles.chipActive]}
              >
                <Text style={[styles.chipText, productId === p.id && styles.chipTextActive]} numberOfLines={1}>
                  {p.name}
                </Text>
              </Pressable>
            ))}
          </View>

          <TextField label="Quantity received" placeholder="0" keyboardType="numeric" value={quantity} onChangeText={setQuantity} />
          <TextField label="Total cost (\u20a6)" placeholder="0" keyboardType="numeric" value={cost} onChangeText={setCost} />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button label="Log purchase" onPress={handleSubmit} loading={createPurchase.isPending} style={styles.submitButton} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  toolbar: { padding: spacing.lg, gap: spacing.md },
  title: { ...typography.h3, color: colors.textPrimary },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
  },
  addButtonText: { ...typography.bodyBold, color: colors.textOnPrimary },
  listContent: { padding: spacing.lg, paddingTop: 0, gap: spacing.md, flexGrow: 1 },
  purchaseCard: { marginBottom: spacing.md, gap: spacing.xs },
  purchaseRow: { flexDirection: 'row', justifyContent: 'space-between' },
  productName: { ...typography.bodyBold, color: colors.textPrimary },
  cost: { ...typography.bodyBold, color: colors.textPrimary },
  meta: { ...typography.caption, color: colors.textMuted },
  modalSafe: { flex: 1, backgroundColor: colors.background },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: { ...typography.h3, color: colors.textPrimary },
  modalBody: { padding: spacing.lg, gap: spacing.md },
  label: { ...typography.label, color: colors.textSecondary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 200,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: colors.textOnPrimary },
  inlineAdd: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end' },
  inlineAddInput: { flex: 1 },
  error: { ...typography.caption, color: colors.danger },
  submitButton: { marginTop: spacing.sm },
});
