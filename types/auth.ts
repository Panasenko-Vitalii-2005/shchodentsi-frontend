export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  savedArticles: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  status?: number;
  message: string;
  data: AuthUser;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  status: number;
  message: string;
  data: AuthUser;
}

export interface ApiErrorResponse {
  message?: string;
}
