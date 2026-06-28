import { useAppStore } from "../../../store/app.store";
import { authService } from "../services/authService";
import { supabaseAuthService } from "../../../services/supabase/authService";
import { AuthUser } from "../types";

export const useAuthStore = () => {
  const user = useAppStore((state) => state.user);
  const setUser = useAppStore((state) => state.setUser);
  const reset = useAppStore((state) => state.reset);
  const seedMockData = useAppStore((state) => state.seedMockData);
  const isLoading = useAppStore((state) => state.isLoading);

  const login = async (email: string, password: string): Promise<AuthUser> => {
    const response = await authService.login(email, password);
    setUser({
      id: response.user.id,
      email: response.user.email,
      name: response.user.name,
      createdAt: new Date(response.user.createdAt),
    });
    return response.user;
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ): Promise<AuthUser> => {
    const response = await authService.register(name, email, password);
    setUser({
      id: response.user.id,
      email: response.user.email,
      name: response.user.name,
      createdAt: new Date(response.user.createdAt),
    });
    return response.user;
  };

  const logout = () => {
    reset();
    supabaseAuthService.signOut().catch((err) => {
      console.error("[AUTH STORE] Supabase sign out failed:", err);
    });
  };

  return {
    user,
    isLoading,
    login,
    register,
    logout,
  };
};
