import { create } from "zustand";

export interface AuthUser {
  name: string;
}

interface AuthState {
  /** null while signed out; real sign-in arrives in a later stage. */
  user: AuthUser | null;
}

export const useAuthStore = create<AuthState>(() => ({ user: null }));
