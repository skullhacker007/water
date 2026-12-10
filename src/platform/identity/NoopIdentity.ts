import type { IdentityPort, IdentityUser } from './IdentityPort';

export class NoopIdentity implements IdentityPort {
  async signIn(): Promise<IdentityUser | null> {
    return null;
  }

  async signOut(): Promise<void> {
    // No-op
  }

  async current(): Promise<IdentityUser | null> {
    return null;
  }
}
