import { apiClient } from '@/lib/api/client';
import type { Article } from '@/types/article';
import type { ArticlesListPage } from '@/types/articlesList';
import type { ProfileTab } from '@/types/profile';

interface Response {
  data: { items: Article[]; pagination: { page: number; totalPages: number } };
}

export async function fetchProfileArticles(
  tab: ProfileTab,
  page: number,
): Promise<ArticlesListPage> {
  const path = tab === 'mine' ? '/users/me/articles' : '/users/me/saved';
  const { data } = await apiClient.get<Response>(path, { params: { page, perPage: 12 } });
  const { items, pagination } = data.data;

  return { articles: items, page: pagination.page, totalPages: pagination.totalPages };
}
