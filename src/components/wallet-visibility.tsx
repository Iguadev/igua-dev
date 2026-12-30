'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

const WalletVisibility = createContext<{ hidden: boolean; toggle: () => void } | null>(null);

export function WalletVisibilityProvider({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  return (
    <WalletVisibility.Provider value={{ hidden, toggle: () => setHidden((value) => !value) }}>
      {children}
    </WalletVisibility.Provider>
  );
}

export function useWalletVisibility() {
  const visibility = useContext(WalletVisibility);
  if (!visibility) throw new Error('Wallet balances need the wallet visibility provider');
  return visibility;
}
