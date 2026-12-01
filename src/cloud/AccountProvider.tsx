import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { type AccountService, createAccountService } from './account';
import { getSupabase } from './client';

export type AccountState =
  | { status: 'unconfigured' }
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'signedIn'; email: string; userId: string };

type Ctx = { account: AccountState; service: AccountService | null };
const AccountContext = createContext<Ctx>({ account: { status: 'unconfigured' }, service: null });

/**
 * Optional account. Without a configured cloud project (or while signed out) the app works exactly
 * the same with local data only.
 */
export function AccountProvider({ children }: { children: React.ReactNode }) {
  const client = getSupabase();
  const [account, setAccount] = useState<AccountState>(client ? { status: 'loading' } : { status: 'unconfigured' });
  const service = useMemo(() => (client ? createAccountService(client) : null), [client]);

  useEffect(() => {
    if (!client) return;
    const toState = (session: { user: { id: string; email?: string } } | null): AccountState =>
      session ? { status: 'signedIn', email: session.user.email ?? '', userId: session.user.id } : { status: 'signedOut' };

    client.auth
      .getSession()
      .then(({ data }) => setAccount(toState(data.session)))
      .catch(() => setAccount({ status: 'signedOut' }));
    const { data } = client.auth.onAuthStateChange((_event, session) => setAccount(toState(session)));

    // Refresh tokens only while the app is in the foreground (recommended for React Native).
    if (AppState.currentState === 'active') client.auth.startAutoRefresh();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    });
    return () => {
      data.subscription.unsubscribe();
      sub.remove();
    };
  }, [client]);

  return <AccountContext.Provider value={{ account, service }}>{children}</AccountContext.Provider>;
}

export const useAccount = () => useContext(AccountContext);
