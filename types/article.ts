export interface Article {
  _id: string;
  img: string;
  title: string;
  article: string;
  category: string;
  rate: number;
  ownerId: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  savesCount: number;
  owner: {
    _id: string;
    name?: string;
    avatarUrl?: string;
  } | null;
}

export interface ArticlesPageData {
  page: number;
  perPage: number;
  totalArticles: number;
  totalPages: number;
  articles: Article[];
}

export interface ArticlesResponse {
  status: number;
  message: string;
  data: ArticlesPageData;
}
