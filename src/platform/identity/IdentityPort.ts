export interface IdentityUser {
  userId: string;
  displayName?: string;
}

export interface IdentityPort {
  signIn(): Promise<IdentityUser | null>;
  signOut(): Promise<void>;
  current(): Promise<IdentityUser | null>;
}
