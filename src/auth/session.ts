import { useAuth } from '@hooks/useAuth';

/**
 * Reads session identity exclusively through useAuth.
 */
export function useSessionSummary() {
  const { user, isSignedIn, isLoading } = useAuth();
  return {
    userId: user?.userId ?? null,
    displayName: user?.displayName ?? null,
    isSignedIn,
    isLoading,
    mode: isSignedIn ? 'signed_in' : 'local_only',
  } as const;
}
