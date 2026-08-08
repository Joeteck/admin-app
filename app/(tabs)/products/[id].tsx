import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View, Image } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ProductForm, ProductFormValues } from '../../../src/components/ProductForm';
import { Card } from '../../../src/components/Card';
import { Button } from '../../../src/components/Button';
import { TextField } from '../../../src/components/TextField';
import { useProduct, useUpdateProduct } from '../../../src/hooks/use-products';
import { useAdjustStock } from '../../../src/hooks/use-inventory';
import { parseApiError } from '../../../src/lib/error-utils';
import { colors, spacing, typography } from '../../../src/theme/tokens';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const productQuery = useProduct(id);
  const updateProduct = useUpdateProduct();
  const adjustStock = useAdjustStock();

  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustNote, setAdjustNote] = useState('');

  if (productQuery.isLoading || !productQuery.data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const product = productQuery.data;

  function handleSubmit(values: ProductFormValues) {
    updateProduct.mutate(
      {
        id,
        input: {
          categoryId: values.categoryId,
          name: values.name.trim(),
          description: values.description.trim() || undefined,
          imageUrl: values.imageUrl || undefined,
          unit: values.unit.trim(),
          price: Number(values.price),
          lowStockAt: Number(values.lowStockAt) || 5,
        },
      },
      {
        onSuccess: () => router.back(),
        onError: (err: any) =>
          Alert.alert('Could not save changes', parseApiError(err)),
      },
    );
  }

  function handleAdjust(direction: 1 | -1) {
    const amount = Number(adjustAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Enter a quantity', 'Enter how many units to add or remove.');
      return;
    }
    adjustStock.mutate(
      { productId: id, change: amount * direction, note: adjustNote.trim() || undefined },
      {
        onSuccess: () => {
          setAdjustAmount('');
          setAdjustNote('');
          productQuery.refetch();
        },
        onError: (err: any) =>
          Alert.alert('Could not adjust stock', err?.response?.data?.message?.toString() ?? 'Try again'),
      },
    );
  }

  return (
    <View style={styles.flex}>
      <Card style={styles.stockCard}>
        <Text style={styles.stockLabel}>Current stock</Text>
        <Text style={styles.stockValue}>{product.stock} {product.unit}</Text>

        <View style={styles.adjustRow}>
          <View style={styles.adjustInput}>
            <TextField placeholder="Qty" keyboardType="numeric" value={adjustAmount} onChangeText={setAdjustAmount} />
          </View>
          <Button label="+ Add" variant="secondary" onPress={() => handleAdjust(1)} loading={adjustStock.isPending} />
          <Button label="\u2212 Remove" variant="secondary" onPress={() => handleAdjust(-1)} loading={adjustStock.isPending} />
        </View>
        <TextField placeholder="Reason (optional) e.g. damaged stock" value={adjustNote} onChangeText={setAdjustNote} />
      </Card>

      <ProductForm
        submitLabel="Save changes"
        loading={updateProduct.isPending}
        showStockField={false}
        initialValues={{
          categoryId: product.categoryId,
          name: product.name,
          description: product.description ?? '',
          unit: product.unit,
          price: product.price,
          stock: String(product.stock),
          lowStockAt: String(product.lowStockAt),
        }}
        onSubmit={handleSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  stockCard: { margin: spacing.lg, marginBottom: 0, gap: spacing.sm },
  stockLabel: { ...typography.caption, color: colors.textSecondary },
  stockValue: { ...typography.h2, color: colors.textPrimary },
  adjustRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end' },
  adjustInput: { flex: 1 },
});
