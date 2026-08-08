import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../theme/tokens';

interface ImageUploadProps {
  imageUrl: string | null;
  onPress: () => void;
  onRemove?: () => void;
  loading?: boolean;
}

export function ImageUpload({ imageUrl, onPress, onRemove, loading }: ImageUploadProps) {
  return (
    <View style={styles.container}>
      <Pressable 
        style={[styles.uploadBox, loading && styles.uploadBoxDisabled]} 
        onPress={onPress}
        disabled={loading}
      >
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.preview} resizeMode="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="image-outline" size={32} color={colors.textMuted} />
            <Text style={styles.placeholderText}>Add product image</Text>
          </View>
        )}
      </Pressable>
      {imageUrl && onRemove && (
        <Pressable style={styles.removeButton} onPress={onRemove} disabled={loading}>
          <Ionicons name="close-circle" size={20} color={colors.danger} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative', alignSelf: 'flex-start' },
  uploadBox: {
    width: 120,
    height: 120,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  uploadBoxDisabled: { opacity: 0.5 },
  preview: { width: '100%', height: '100%' },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  placeholderText: { ...typography.caption, color: colors.textMuted },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
});