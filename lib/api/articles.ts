import { apiClient } from '@/lib/api/client';
import type { ArticlesPageData, ArticlesResponse } from '@/types/article';

export async function fetchArticles(
  page: number,
  perPage: number,
  categoryId: string,
): Promise<ArticlesPageData> {
  const { data } = await apiClient.get<ArticlesResponse>('/articles', {
    params: { page, perPage, categoryId },
  });

  return data.data;
}
