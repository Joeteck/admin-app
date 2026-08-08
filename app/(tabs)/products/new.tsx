import React from 'react';
import { Alert, View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ProductForm, ProductFormValues } from '../../../src/components/ProductForm';
import { useCreateProduct } from '../../../src/hooks/use-products';
import { parseApiError } from '../../../src/lib/error-utils';
import { colors } from '../../../src/theme/tokens';

export default function NewProductScreen() {
  const createProduct = useCreateProduct();

  function handleSubmit(values: ProductFormValues) {
    createProduct.mutate(
      {
        categoryId: values.categoryId,
        name: values.name.trim(),
        description: values.description.trim() || undefined,
        imageUrl: values.imageUrl || undefined,
        unit: values.unit.trim(),
        price: Number(values.price),
        stock: Number(values.stock) || 0,
        lowStockAt: Number(values.lowStockAt) || 5,
      },
      {
        onSuccess: () => router.back(),
        onError: (err: any) =>
          Alert.alert('Could not create product', parseApiError(err)),
      },
    );
  }

  return (
    <View style={styles.container}>
      <ProductForm submitLabel="Add product" loading={createProduct.isPending} onSubmit={handleSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
