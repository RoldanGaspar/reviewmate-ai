import { supabaseAuthService } from "../../../services/supabase/authService";
import { AuthResponse } from "../types";

/**
 * Authentication validation wrapper bridging local screen modules
 * with the real Supabase Auth SDK integrations.
 */
export const authService = {
  /**
   * Logs in an existing user with email and password via Supabase.
   */
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const user = await supabaseAuthService.signIn(email, password);
    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      },
      token: "supabase-session-token",
    };
  },

  /**
   * Registers a new user with email, password, and name via Supabase.
   */
  register: async (
    name: string,
    email: string,
    password: string
  ): Promise<AuthResponse> => {
    const user = await supabaseAuthService.signUp(email, password, name);
    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      },
      token: "supabase-session-token",
    };
  },
};
