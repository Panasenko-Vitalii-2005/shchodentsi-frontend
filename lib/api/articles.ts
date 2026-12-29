import { apiClient } from '@/lib/api/client';
import type { ArticlesPageData, ArticlesResponse } from '@/types/article';

export async function fetchArticles(
  page: number,
  perPage: number,
  categoryId: string,
  type?: 'popular',
): Promise<ArticlesPageData> {
  const { data } = await apiClient.get<ArticlesResponse>('/articles', {
    params: {
      page,
      perPage,
      categoryId,
      ...(type ? { type } : {}),
    },
  });

  return data.data;
}

export async function fetchRecommendedArticles(
  articleId: string,
  page = 1,
  perPage = 3,
): Promise<ArticlesPageData> {
  const { data } = await apiClient.get<ArticlesResponse>('/articles/recommended', {
    params: { articleId, page, perPage },
  });

  return data.data;
}
