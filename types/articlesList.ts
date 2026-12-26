import type { Article } from '@/types/article';

export interface ArticlesListPage {
  articles: Article[];
  page: number;
  totalPages: number;
}
