import type { IdentityPort, IdentityUser } from './IdentityPort';

/**
 * TODO: Wire @react-native-google-signin/google-signin in Phase 5.
 * Google Sign-In is optional and never blocks local features.
 */
export class GoogleSignInAdapter implements IdentityPort {
  async signIn(): Promise<IdentityUser | null> {
    throw new Error('GoogleSignInAdapter.signIn: not implemented (TODO)');
  }

  async signOut(): Promise<void> {
    // TODO: revoke/sign out Google session
  }

  async current(): Promise<IdentityUser | null> {
    return null;
  }
}
