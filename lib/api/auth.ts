import axios from 'axios';
import type { RegisterRequest, RegisterResponse } from '@/types/auth';

export async function registerUser(payload: RegisterRequest): Promise<RegisterResponse> {
  const { data } = await axios.post<RegisterResponse>('/api/auth/register', payload, {
    withCredentials: true,
  });

  return data;
}
