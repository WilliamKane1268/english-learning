import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AccountResponse } from '@/types/account';
import { accountApi } from '@/api/accountApi';

const DEMO_ACCOUNT_ID = '00000000-0000-0000-0000-000000000001';
const STORAGE_KEY = 'el_account_id';

interface AuthContextValue {
  account: AccountResponse | null;
  accountId: string;
  isLoading: boolean;
  refreshAccount: () => Promise<void>;
  switchAccount: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accountId, setAccountId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY) ?? DEMO_ACCOUNT_ID;
  });
  const [account, setAccount] = useState<AccountResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAccount = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      const data = await accountApi.getById(id);
      setAccount(data);
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      if (id !== DEMO_ACCOUNT_ID) {
        setAccountId(DEMO_ACCOUNT_ID);
      } else {
        setAccount(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccount(accountId);
  }, [accountId, fetchAccount]);

  const refreshAccount = useCallback(() => fetchAccount(accountId), [accountId, fetchAccount]);

  const switchAccount = useCallback((id: string) => {
    setAccountId(id);
  }, []);

  return (
    <AuthContext.Provider value={{ account, accountId, isLoading, refreshAccount, switchAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
