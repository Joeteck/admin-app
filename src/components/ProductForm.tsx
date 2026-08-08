import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, ActivityIndicator, Alert } from 'react-native';
import { useCategories } from '../hooks/use-categories';
import { TextField } from './TextField';
import { Button } from './Button';
import { ImageUpload } from './ImageUpload';
import { useImageUpload, pickImage } from '../hooks/use-image-upload';
import { colors, radius, spacing, typography } from '../theme/tokens';

export interface ProductFormValues {
  categoryId: string;
  name: string;
  description: string;
  imageUrl: string | null;
  unit: string;
  price: string;
  stock: string;
  lowStockAt: string;
}

interface ProductFormProps {
  initialValues?: Partial<ProductFormValues>;
  submitLabel: string;
  loading?: boolean;
  showStockField?: boolean;
  onSubmit: (values: ProductFormValues) => void;
}

const DEFAULTS: ProductFormValues = {
  categoryId: '',
  name: '',
  description: '',
  imageUrl: null,
  unit: '',
  price: '',
  stock: '0',
  lowStockAt: '5',
};

export function ProductForm({ initialValues, submitLabel, loading, showStockField = true, onSubmit }: ProductFormProps) {
  const categoriesQuery = useCategories();
  const imageUpload = useImageUpload();
  const [values, setValues] = useState<ProductFormValues>({ ...DEFAULTS, ...initialValues });
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleImageSelect() {
    const uri = await pickImage();
    if (!uri) return;

    try {
      const result = await imageUpload.mutateAsync(uri);
      update('imageUrl', result.url);
    } catch (err: any) {
      Alert.alert('Upload failed', err?.response?.data?.message ?? 'Could not upload image');
    }
  }

  function handleImageRemove() {
    update('imageUrl', null);
  }

  function handleSubmit() {
    setError(null);
    if (!values.categoryId) {
      setError('Choose a category');
      return;
    }
    if (!values.name.trim()) {
      setError('Product name is required');
      return;
    }
    if (!values.unit.trim()) {
      setError('Unit is required, e.g. bag, bottle, carton');
      return;
    }
    const price = Number(values.price);
    if (!price || price <= 0) {
      setError('Enter a valid price');
      return;
    }
    onSubmit(values);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Product image</Text>
      <ImageUpload
        imageUrl={values.imageUrl}
        onPress={handleImageSelect}
        onRemove={values.imageUrl ? handleImageRemove : undefined}
        loading={imageUpload.isPending}
      />
      {imageUpload.isPending && (
        <View style={styles.uploadingIndicator}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.uploadingText}>Uploading...</Text>
        </View>
      )}

      <Text style={styles.label}>Category</Text>
      <View style={styles.chipRow}>
        {(categoriesQuery.data ?? []).map((category) => {
          const isActive = category.id === values.categoryId;
          return (
            <Pressable
              key={category.id}
              onPress={() => update('categoryId', category.id)}
              style={[styles.chip, isActive && styles.chipActive]}
            >
              <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{category.name}</Text>
            </Pressable>
          );
        })}
      </View>

      <TextField label="Product name" placeholder="e.g. Rice (50kg bag)" value={values.name} onChangeText={(v) => update('name', v)} />
      <TextField
        label="Description (optional)"
        placeholder="Short description"
        value={values.description}
        onChangeText={(v) => update('description', v)}
        multiline
      />
      <TextField label="Unit" placeholder="e.g. bag, bottle, carton" value={values.unit} onChangeText={(v) => update('unit', v)} />
      <TextField
        label="Price (\u20a6)"
        placeholder="0"
        keyboardType="numeric"
        value={values.price}
        onChangeText={(v) => update('price', v)}
      />
      {showStockField && (
        <TextField
          label="Stock quantity"
          placeholder="0"
          keyboardType="numeric"
          value={values.stock}
          onChangeText={(v) => update('stock', v)}
        />
      )}
      <TextField
        label="Low stock alert threshold"
        placeholder="5"
        keyboardType="numeric"
        value={values.lowStockAt}
        onChangeText={(v) => update('lowStockAt', v)}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button label={submitLabel} onPress={handleSubmit} loading={loading} style={styles.submitButton} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  label: { ...typography.label, color: colors.textSecondary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: colors.textOnPrimary },
  error: { ...typography.caption, color: colors.danger },
  submitButton: { marginTop: spacing.md },
  uploadingIndicator: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.xs },
  uploadingText: { ...typography.caption, color: colors.textMuted },
});
