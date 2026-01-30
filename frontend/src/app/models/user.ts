export interface User {
  id: number;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  created_at?: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: 'USER' | 'ADMIN';
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
}