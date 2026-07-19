import * as SecureStore from 'expo-secure-store';

// Thin wrapper so the rest of the app never imports expo-secure-store directly —
// makes it trivial to swap storage backends later without touching call sites.
export const secureStorage = {
  async get(key: string): Promise<string | null> {
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string): Promise<void> {
    await SecureStore.setItemAsync(key, value);
  },
  async remove(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key);
  },
};

export const STORAGE_KEYS = {
  accessToken: 'cm_access_token',
  refreshToken: 'cm_refresh_token',
} as const;
