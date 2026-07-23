import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { secureStorage, STORAGE_KEYS } from './secure-storage';
import { authApi } from '../api/auth';
import { User, Role } from '../types/models';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasStaffAccess: boolean;
  requestOtp: (phone: string) => Promise<void>;
  verifyOtp: (phone: string, code: string, name?: string) => Promise<User>;
  loginWithGoogle: (supabaseAccessToken: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const STAFF_ROLES: Role[] = ['STAFF', 'OWNER', 'SUPER_ADMIN'];

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const me = await authApi.me();
      setUser(me);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    (async () => {
      const token = await secureStorage.get(STORAGE_KEYS.accessToken);
      if (token) {
        await refreshUser();
      }
      setIsLoading(false);
    })();
  }, [refreshUser]);

  const requestOtp = useCallback(async (phone: string) => {
    await authApi.requestOtp(phone);
  }, []);

  const verifyOtp = useCallback(async (phone: string, code: string, name?: string): Promise<User> => {
    const tokens = await authApi.verifyOtp(phone, code, name);
    await secureStorage.set(STORAGE_KEYS.accessToken, tokens.accessToken);
    await secureStorage.set(STORAGE_KEYS.refreshToken, tokens.refreshToken);
    const me = await authApi.me();
    setUser(me);
    return me;
  }, []);

  const loginWithGoogle = useCallback(async (supabaseAccessToken: string): Promise<User> => {
    const tokens = await authApi.googleLogin(supabaseAccessToken);
    await secureStorage.set(STORAGE_KEYS.accessToken, tokens.accessToken);
    await secureStorage.set(STORAGE_KEYS.refreshToken, tokens.refreshToken);
    const me = await authApi.me();
    setUser(me);
    return me;
  }, []);

  const logout = useCallback(async () => {
    await secureStorage.remove(STORAGE_KEYS.accessToken);
    await secureStorage.remove(STORAGE_KEYS.refreshToken);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      hasStaffAccess: !!user && STAFF_ROLES.includes(user.role),
      requestOtp,
      verifyOtp,
      loginWithGoogle,
      logout,
      refreshUser,
    }),
    [user, isLoading, requestOtp, verifyOtp, loginWithGoogle, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
