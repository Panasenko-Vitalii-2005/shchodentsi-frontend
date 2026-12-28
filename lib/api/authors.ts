import { apiClient } from '@/lib/api/client';
import type { AuthorsPage, AuthorsResponse } from '@/types/author';

export async function fetchAuthors(page: number, perPage: number): Promise<AuthorsPage> {
  const { data } = await apiClient.get<AuthorsResponse>('/users', {
    params: { page, perPage },
  });

  return data.data;
}
