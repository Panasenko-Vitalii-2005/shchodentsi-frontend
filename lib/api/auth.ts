import axios from 'axios';
import { apiClient } from '@/lib/api/client';
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '@/types/auth';

export async function registerUser(payload: RegisterRequest): Promise<RegisterResponse> {
  const { data } = await axios.post<RegisterResponse>('/api/auth/register', payload, {
    withCredentials: true,
  });

  return data;
}

export async function loginUser(payload: LoginRequest): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/auth/login', payload);

  return data;
}
