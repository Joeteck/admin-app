import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '../../../src/theme/tokens';

export default function ProductsStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        headerTintColor: colors.textPrimary,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Inventory' }} />
      <Stack.Screen name="new" options={{ title: 'Add Product', presentation: 'modal' }} />
      <Stack.Screen name="[id]" options={{ title: 'Edit Product' }} />
    </Stack>
  );
}
