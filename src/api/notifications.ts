import { apiClient } from '../lib/api-client';

export const notificationsApi = {
  async registerPushToken(token: string, platform: 'IOS' | 'ANDROID') {
    const { data } = await apiClient.post('/notifications/push-token', { token, platform });
    return data.data;
  },
};
