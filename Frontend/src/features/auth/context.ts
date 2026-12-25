import { createContext, useContext } from 'react';
import type { Session, User } from './schemas';

export type AuthContextValue = {
  user: User | null;
  /** Reports and clean-ups are for citizens only (backend plan B2). */
  isCitizen: boolean;
  signIn: (session: Session) => void;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
