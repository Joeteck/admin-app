import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { notificationsApi } from '../api/notifications';
import { useAuth } from '../lib/auth-context';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Requests push permission and registers the Expo push token with the backend
 * once the admin/staff user is authenticated. Silently no-ops on simulators,
 * which don't support push tokens.
 */
export function usePushNotifications() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !Device.isDevice) return;

    (async () => {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') return;

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          lightColor: '#FF6600',
        });
      }

      try {
        const tokenResponse = await Notifications.getExpoPushTokenAsync();
        await notificationsApi.registerPushToken(
          tokenResponse.data,
          Platform.OS === 'ios' ? 'IOS' : 'ANDROID',
        );
      } catch {
        // Push registration failing shouldn't block the app from being usable.
      }
    })();
  }, [isAuthenticated]);
}
