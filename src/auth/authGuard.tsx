import React from 'react';
import { useAuthContext } from './AuthProvider';

export interface AuthGuardProps {
  /**
   * Local features must always be reachable without signing in.
   * Optional sign-in prompts can use `fallback` only for cloud-only extras.
   */
  requireAuth?: boolean;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({
  requireAuth = false,
  fallback = null,
  children,
}) => {
  const { isSignedIn } = useAuthContext();

  if (requireAuth && !isSignedIn) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
