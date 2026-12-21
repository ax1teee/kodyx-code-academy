import { create } from "zustand";

import { supabase } from "@/lib/supabase";

export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  xp: number;
  last_active: string | null;
}

interface AuthState {
  /** null while the session is still loading, undefined when signed out. */
  userId: string | null | undefined;
  profile: Profile | null;
  init: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string, name: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  profile: null,

  init: async () => {
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    set({ userId: session?.user.id ?? undefined });
    supabase.auth.onAuthStateChange((_event, newSession) => {
      set({ userId: newSession?.user.id ?? undefined, profile: null });
      if (newSession) {
        (async () => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("id, display_name, avatar_url, xp, last_active")
            .eq("id", newSession.user.id)
            .maybeSingle();
          set({ profile: profile ?? null });
        })();
      }
    });
  },

  refreshProfile: async () => {
    const { userId } = useAuthStore.getState();
    if (!userId) return;
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, display_name, avatar_url, xp, last_active")
      .eq("id", userId)
      .maybeSingle();
    set({ profile: profile ?? null });
  },

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return translateAuthError(error.message);
    return null;
  },

  signUp: async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return translateAuthError(error.message);
    if (!data.session) return "Проверьте почту и подтвердите регистрацию.";
    return null;
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ userId: undefined, profile: null });
  },
}));

function translateAuthError(message: string): string {
  if (message.includes("Invalid login credentials")) return "Неверная почта или пароль.";
  if (message.includes("already registered")) return "Пользователь с такой почтой уже есть.";
  if (message.includes("Password")) return "Пароль должен быть не короче 6 символов.";
  if (message.includes("valid email")) return "Введите корректную почту.";
  if (message.includes(" Email rate limit")) return "Слишком много попыток, попробуйте позже.";
  return message;
}
