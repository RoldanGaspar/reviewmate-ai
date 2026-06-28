import { supabase } from "../../lib/supabase";
import { AppUser } from "../../types";
import * as Linking from "expo-linking";

/**
 * Authentication service wrapping Supabase Auth APIs.
 */
export const supabaseAuthService = {
  /**
   * Registers a new user with email, password, and custom metadata profile name.
   */
  signUp: async (email: string, password: string, name: string): Promise<AppUser> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
        emailRedirectTo: Linking.createURL("/"),
      },
    });

    if (error) throw error;
    if (!data.user) {
      throw new Error("This email is already registered, or email confirmation is required. Please check your inbox or try logging in.");
    }

    return {
      id: data.user.id,
      email: data.user.email || email,
      name: data.user.user_metadata?.name || name,
      createdAt: new Date(data.user.created_at),
    };
  },

  /**
   * Authenticates a user with email and password.
   */
  signIn: async (email: string, password: string): Promise<AppUser> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    if (!data.user) throw new Error("Login failed: User object is null");

    return {
      id: data.user.id,
      email: data.user.email || email,
      name: data.user.user_metadata?.name || "User",
      createdAt: new Date(data.user.created_at),
    };
  },

  /**
   * Clears session cookies and signs the user out of the application.
   */
  signOut: async (): Promise<void> => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  /**
   * Fetches active user session profile data.
   */
  getCurrentUser: async (): Promise<AppUser | null> => {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session || !session.user) return null;

    const user = session.user;
    return {
      id: user.id,
      email: user.email || "",
      name: user.user_metadata?.name || "User",
      createdAt: new Date(user.created_at),
    };
  },
};
