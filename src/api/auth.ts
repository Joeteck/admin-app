import { apiClient } from '../lib/api-client';
import { User } from '../types/models';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: { id: string; phone: string | null; email: string | null; role: string };
}

export const authApi = {
  async requestOtp(phone: string): Promise<{ message: string; expiresInMinutes: number }> {
    const { data } = await apiClient.post('/auth/otp/request', { phone });
    return data.data;
  },

  async verifyOtp(phone: string, code: string, name?: string): Promise<AuthTokens> {
    const { data } = await apiClient.post('/auth/otp/verify', { phone, code, name });
    return data.data;
  },

  async googleLogin(supabaseAccessToken: string): Promise<AuthTokens> {
    const { data } = await apiClient.post('/auth/google', { supabaseAccessToken });
    return data.data;
  },

  async me(): Promise<User> {
    const { data } = await apiClient.get('/users/me');
    return data.data;
  },
};
