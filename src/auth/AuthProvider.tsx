import React, { createContext, useCallback, useContext, useEffect } from 'react';
import { useContainer } from '@app/container';
import type { IdentityUser } from '@platform/identity';
import { useAppStore } from '@store';

export interface AuthContextValue {
  user: IdentityUser | null;
  isSignedIn: boolean;
  isLoading: boolean;
  signIn: () => Promise<IdentityUser | null>;
  signInWithEmail: (email: string, name?: string) => Promise<IdentityUser>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { identityPort } = useContainer();
  const user = useAppStore(s => s.authUser);
  const isLoading = useAppStore(s => s.authLoading);
  const setAuthUser = useAppStore(s => s.setAuthUser);
  const setAuthLoading = useAppStore(s => s.setAuthLoading);
  const setAuthPromptDismissed = useAppStore(s => s.setAuthPromptDismissed);
  const showToast = useAppStore(s => s.showToast);

  useEffect(() => {
    let mounted = true;
    identityPort
      .current()
      .then(current => {
        if (mounted && current) {
          setAuthUser(current);
        }
      })
      .catch(() => {
        // Optional auth failure must never block local usage
      });
    return () => {
      mounted = false;
    };
  }, [identityPort, setAuthUser]);

  const signIn = useCallback(async () => {
    setAuthLoading(true);
    try {
      const signedInUser = await identityPort.signIn();
      setAuthUser(signedInUser);
      if (signedInUser) {
        setAuthPromptDismissed(true);
      }
      return signedInUser;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Google Sign-In is unavailable.';
      showToast(message, 'error');
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [identityPort, setAuthLoading, setAuthPromptDismissed, setAuthUser, showToast]);

  const signInWithEmail = useCallback(
    async (email: string, name?: string): Promise<IdentityUser> => {
      setAuthLoading(true);
      try {
        const trimmed = email.trim();
        const derivedName =
          name?.trim() || trimmed.split('@')[0] || 'Water User';
        const localUser: IdentityUser = {
          userId: `local:${trimmed.toLowerCase()}`,
          displayName: derivedName,
        };
        setAuthUser(localUser);
        setAuthPromptDismissed(true);
        return localUser;
      } finally {
        setAuthLoading(false);
      }
    },
    [setAuthLoading, setAuthPromptDismissed, setAuthUser],
  );

  const signOut = useCallback(async () => {
    setAuthLoading(true);
    try {
      await identityPort.signOut();
      setAuthUser(null);
      setAuthPromptDismissed(false);
    } finally {
      setAuthLoading(false);
    }
  }, [identityPort, setAuthLoading, setAuthPromptDismissed, setAuthUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isSignedIn: user !== null,
        isLoading,
        signIn,
        signInWithEmail,
        signOut,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used inside AuthProvider.');
  }
  return ctx;
}
