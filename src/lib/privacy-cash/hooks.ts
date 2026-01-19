'use client';

import { useState, useCallback, useEffect } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { PrivacyCash } from 'privacycash';

import {
  PrivateBalance,
  PrivateBalanceSPL,
  TransactionResult,
  TOKEN_MINTS,
} from './types';

interface PrivacyCashState {
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  solBalance: PrivateBalance;
  usdcBalance: PrivateBalanceSPL | null;
}

// main hook for privacy cash operations
export function usePrivacyCash() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [state, setState] = useState<PrivacyCashState>({
    isInitialized: false,
    isLoading: false,
    error: null,
    solBalance: { lamports: 0 },
    usdcBalance: null,
  });
  const [client, setClient] = useState<PrivacyCash | null>(null);

  // initialize client when wallet connects
  useEffect(() => {
    const initClient = async () => {
      if (!wallet.publicKey || !wallet.signMessage) {
        setClient(null);
        setState((prev) => ({ ...prev, isInitialized: false }));
        return;
      }

      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        // update latest SDK initialization method here
        // Privacy cash requires signing a message to derive encryption keys, the sdk handles this internally when initialized with the wallet
        // Note: The actual initialization depends on the SDKs frontend API
        // This is a placeholder - adjust based on actual SDK documentation
        const privacyCashClient = new PrivacyCash({
          RPC_url: connection.rpcEndpoint,
          // Frontend wallet integration - SDK should support wallet adapter
          owner: wallet.publicKey.toBase58(),
        });

        setClient(privacyCashClient);
        setState((prev) => ({
          ...prev,
          isInitialized: true,
          isLoading: false,
        }));
      } catch (error) {
        console.error('Failed to initialize Privacy Cash:', error);
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Failed to initialize',
        }));
      }
    };

    initClient();
  }, [wallet.publicKey, wallet.signMessage, connection.rpcEndpoint]);

  // refresh balances
  const refreshBalances = useCallback(async () => {
    if (!client) return;
    try {
      setState((prev) => ({ ...prev, isLoading: true }));
      const [solBalance, usdcBalance] = await Promise.all([
        client.getPrivateBalance(),
        client.getPrivateBalanceSpl(TOKEN_MINTS.USDC),
      ]);

      setState((prev) => ({
        ...prev,
        isLoading: false,
        solBalance: { lamports: solBalance.lamports },
        usdcBalance: { amount: usdcBalance.amount, mintAddress: TOKEN_MINTS.USDC },
      }));
    } catch (error) {
      console.error('Failed to refresh balances:', error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to refresh',
      }));
    }
  }, [client]);

  // deposit sol
  const depositSOL = useCallback(
    async (lamports: number): Promise<TransactionResult> => {
      if (!client) {
        return { success: false, error: 'Client not initialized' };
      }
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        const result = await client.deposit({ lamports });
        await refreshBalances();
        return {
          success: true,
          signature: result?.toString(),
        };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Deposit failed';
        setState((prev) => ({ ...prev, isLoading: false, error: errorMsg }));
        return { success: false, error: errorMsg };
      }
    },
    [client, refreshBalances]
  );

  // withdraw sol
  const withdrawSOL = useCallback(
    async (lamports: number, recipientAddress: string): Promise<TransactionResult> => {
      if (!client) {
        return { success: false, error: 'Client not initialized' };
      }
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        const result = await client.withdraw({ lamports, recipientAddress });
        await refreshBalances();
        return {
          success: true,
          signature: result?.toString(),
        };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Withdraw failed';
        setState((prev) => ({ ...prev, isLoading: false, error: errorMsg }));
        return { success: false, error: errorMsg };
      }
    },
    [client, refreshBalances]
  );

  // deposit spl tokens
  const depositSPL = useCallback(
    async (amount: number, mintAddress: PublicKey): Promise<TransactionResult> => {
      if (!client) {
        return { success: false, error: 'Client not initialized' };
      }
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        const result = await client.depositSPL({ amount, mintAddress });
        await refreshBalances();
        return {
          success: true,
          signature: result?.toString(),
        };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Deposit failed';
        setState((prev) => ({ ...prev, isLoading: false, error: errorMsg }));
        return { success: false, error: errorMsg };
      }
    },
    [client, refreshBalances]
  );

  // withdraw spl tokens
  const withdrawSPL = useCallback(
    async (
      amount: number,
      mintAddress: PublicKey,
      recipientAddress: string
    ): Promise<TransactionResult> => {
      if (!client) {
        return { success: false, error: 'Client not initialized' };
      }
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        const result = await client.withdrawSPL({
          amount,
          mintAddress,
          recipientAddress,
        });
        await refreshBalances();
        return {
          success: true,
          signature: result?.toString(),
        };
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Withdraw failed';
        setState((prev) => ({ ...prev, isLoading: false, error: errorMsg }));
        return { success: false, error: errorMsg };
      }
    },
    [client, refreshBalances]
  );

  // --- hlepers ---
  // deposit usdc
  const depositUSDC = useCallback(
    (amount: number) => depositSPL(amount, TOKEN_MINTS.USDC),
    [depositSPL]
  );

  // withdraw usdc
  const withdrawUSDC = useCallback(
    (amount: number, recipientAddress: string) =>
      withdrawSPL(amount, TOKEN_MINTS.USDC, recipientAddress),
    [withdrawSPL]
  );

  return {
    // state
    isInitialized: state.isInitialized,
    isLoading: state.isLoading,
    error: state.error,
    solBalance: state.solBalance,
    usdcBalance: state.usdcBalance,

    // actions
    refreshBalances,
    depositSOL,
    withdrawSOL,
    depositSPL,
    withdrawSPL,
    depositUSDC,
    withdrawUSDC,
  };
}

// hook for just reading private balances
export function usePrivateBalances() {
  const { solBalance, usdcBalance, refreshBalances, isLoading } = usePrivacyCash();
  return {
    solBalance,
    usdcBalance,
    refreshBalances,
    isLoading,
  };
}
