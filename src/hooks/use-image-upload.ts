import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../lib/api-client';
import * as ImagePicker from 'expo-image-picker';

export interface UploadedImage {
  url: string;
  key: string;
}

/**
 * Hook for uploading images to the server.
 * Returns a mutation that accepts a file URI and returns the uploaded image URL.
 */
export function useImageUpload() {
  return useMutation({
    mutationFn: async (uri: string): Promise<UploadedImage> => {
      // Get file info
      const filename = uri.split('/').pop() || 'upload.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      // Create form data
      const formData = new FormData();
      // @ts-ignore - React Native FormData types are incomplete
      formData.append('file', {
        uri,
        name: filename,
        type,
      } as any);

      const { data } = await apiClient.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return data.data;
    },
  });
}

/**
 * Opens the image picker and returns the selected image URI.
 */
export async function pickImage(): Promise<string | null> {
  const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
  
  if (!permissionResult.granted) {
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || !result.assets?.[0]) {
    return null;
  }

  return result.assets[0].uri;
}

/**
 * Opens the camera to take a photo and returns the image URI.
 */
export async function takePhoto(): Promise<string | null> {
  const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
  
  if (!permissionResult.granted) {
    return null;
  }

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || !result.assets?.[0]) {
    return null;
  }

  return result.assets[0].uri;
}