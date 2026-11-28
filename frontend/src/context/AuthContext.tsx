import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AccountResponse } from '@/types/account';
import { accountApi } from '@/api/accountApi';
import { authApi } from '@/api/authApi';
import { tokenStorage } from '@/api/client';
import { parseJwt } from '@/utils/jwt';

interface AuthContextValue {
  account: AccountResponse | null;
  accountId: string;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  loginWithGoogle: () => void;
  handleOAuthCallback: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const CACHED_ACCOUNT_KEY = 'el_user_account';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<AccountResponse | null>(() => {
    try {
      const cached = localStorage.getItem(CACHED_ACCOUNT_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentAccount = useCallback(async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      setAccount(null);
      localStorage.removeItem(CACHED_ACCOUNT_KEY);
      setIsLoading(false);
      return;
    }

    try {
      const payload = parseJwt(token);
      const email = payload?.sub;
      if (!email) {
        throw new Error('Token does not contain email');
      }

      const accData = await accountApi.getAccountByEmail(email);
      setAccount(accData);
      localStorage.setItem(CACHED_ACCOUNT_KEY, JSON.stringify(accData));
    } catch (err) {
      console.error('Failed to load user account:', err);
      tokenStorage.clearTokens();
      localStorage.removeItem(CACHED_ACCOUNT_KEY);
      setAccount(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentAccount();
  }, [fetchCurrentAccount]);

  const loginWithGoogle = useCallback(() => {
    window.location.href = authApi.loginWithGoogleUrl;
  }, []);

  const handleOAuthCallback = useCallback(async (accessToken: string, refreshToken: string) => {
    tokenStorage.setTokens(accessToken, refreshToken);
    setIsLoading(true);
    await fetchCurrentAccount();
  }, [fetchCurrentAccount]);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
    } catch (err) {
      console.warn('Logout API error:', err);
    }
    tokenStorage.clearTokens();
    localStorage.removeItem(CACHED_ACCOUNT_KEY);
    setAccount(null);
    setIsLoading(false);
    window.location.href = '/login';
  }, []);

  const refreshAccount = useCallback(async () => {
    await fetchCurrentAccount();
  }, [fetchCurrentAccount]);

  const accountId = account?.id || '';
  const isAuthenticated = !!account && !!tokenStorage.getAccessToken();
  const isAdmin = account?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        account,
        accountId,
        isAuthenticated,
        isAdmin,
        isLoading,
        loginWithGoogle,
        handleOAuthCallback,
        logout,
        refreshAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
