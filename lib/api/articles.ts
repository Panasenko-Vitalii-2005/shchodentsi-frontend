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

export interface CreateArticleResponse {
  status: number;
  message: string;
  data: {
    _id: string;
  };
}

export async function createArticle(formData: FormData): Promise<CreateArticleResponse> {
  const { data } = await apiClient.post<CreateArticleResponse>('/articles', formData);

  return data;
}
