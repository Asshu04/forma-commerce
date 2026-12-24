
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
}

export interface User {
  id: number;
  email: string;
  admin: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}
