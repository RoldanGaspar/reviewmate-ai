export interface LoginFormValues {
  email?: string;
  password?: string;
}

export interface RegisterFormValues {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}
